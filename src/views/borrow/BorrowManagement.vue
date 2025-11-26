<template>
  <div class="borrow-management-container">
    <el-card>
      <div slot="header" class="clearfix">
        <span>{{ pageTitle }}</span>
        <el-button
          v-if="!isAdmin"
          type="primary"
          icon="el-icon-plus"
          style="float: right"
          @click="goToBookSearch"
        >
          借阅图书
        </el-button>
      </div>

      <!-- 搜索区域 -->
      <div class="search-section">
        <el-form :model="searchForm" inline>
          <!-- 管理员可以看到借阅人搜索 -->
          <el-form-item v-if="isAdmin" label="借阅人">
            <el-input
              v-model="searchForm.userName"
              placeholder="输入借阅人姓名"
              clearable
              style="width: 150px"
            />
          </el-form-item>

          <el-form-item label="图书名称">
            <el-input
              v-model="searchForm.bookTitle"
              placeholder="输入图书名称"
              clearable
              style="width: 200px"
            />
          </el-form-item>

          <el-form-item label="状态">
            <el-select
              v-model="searchForm.status"
              placeholder="选择状态"
              clearable
            >
              <el-option label="借阅中" :value="0" />
              <el-option label="已归还" :value="1" />
              <el-option label="逾期" :value="2" />
            </el-select>
          </el-form-item>

          <el-form-item>
            <el-button
              type="primary"
              icon="el-icon-search"
              @click="handleSearch"
            >
              搜索
            </el-button>
            <el-button icon="el-icon-refresh" @click="handleReset">
              重置
            </el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 借阅记录表格 -->
      <el-table
        v-loading="loading"
        :data="borrowRecords"
        style="width: 100%"
        empty-text="暂无借阅记录"
      >
        <!-- 管理员显示借阅人列 -->
        <el-table-column
          v-if="isAdmin"
          prop="userName"
          label="借阅人"
          width="120"
        >
          <template slot-scope="scope">
            {{ scope.row.userName || '未知用户' }}
          </template>
        </el-table-column>

        <el-table-column prop="bookTitle" label="图书名称" min-width="200">
          <template slot-scope="scope">
            {{ scope.row.bookTitle || '未知图书' }}
          </template>
        </el-table-column>

        <el-table-column prop="author" label="作者" width="120">
          <template slot-scope="scope">
            {{ scope.row.author || '未知作者' }}
          </template>
        </el-table-column>

        <el-table-column prop="borrowDate" label="借阅日期" width="120">
          <template slot-scope="scope">
            {{ formatDate(scope.row.borrowDate) }}
          </template>
        </el-table-column>

        <el-table-column prop="returnDate" label="应还日期" width="120">
          <template slot-scope="scope">
            {{ formatDate(scope.row.returnDate) }}
          </template>
        </el-table-column>

        <el-table-column
          prop="actualReturnDate"
          label="实际归还日期"
          width="120"
        >
          <template slot-scope="scope">
            {{
              scope.row.actualReturnDate
                ? formatDate(scope.row.actualReturnDate)
                : '-'
            }}
          </template>
        </el-table-column>

        <el-table-column prop="status" label="状态" width="100">
          <template slot-scope="scope">
            <el-tag :type="getStatusType(scope.row.status)" size="small">
              {{ getStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column label="操作" width="150" fixed="right">
          <template slot-scope="scope">
            <el-button
              v-if="scope.row.status === 0 || scope.row.status === 2"
              type="text"
              size="mini"
              @click="handleReturn(scope.row)"
            >
              归还
            </el-button>
            <el-button
              v-if="scope.row.status === 0 || scope.row.status === 2"
              type="text"
              size="mini"
              @click="handleRenew(scope.row)"
            >
              续借
            </el-button>
            <span
              v-if="scope.row.status === 1"
              style="color: #909399; font-size: 12px"
            >
              无操作
            </span>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <el-pagination
        style="margin-top: 20px; text-align: right"
        :current-page="pagination.currentPage"
        :page-size="pagination.pageSize"
        :total="pagination.total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handlePageChange"
      />
    </el-card>
  </div>
</template>

<script>
import { getBorrowRecordsPage, returnBook, renewBook } from '@/api/borrow';

export default {
  name: 'BorrowManagement',
  data() {
    return {
      loading: false,
      searchForm: {
        userName: '', // 改为 userName 与后端参数一致
        bookTitle: '',
        status: '',
      },
      borrowRecords: [],
      pagination: {
        currentPage: 1,
        pageSize: 10,
        total: 0,
      },
      localUserInfo: null,
    };
  },
  computed: {
    isAdmin() {
      const userInfo = this.localUserInfo || this.$store.state.user.userInfo;
      return userInfo && userInfo.role === 1;
    },
    pageTitle() {
      return this.isAdmin ? '借阅管理' : '我的借阅';
    },
    currentUserId() {
      const userInfo = this.localUserInfo || this.$store.state.user.userInfo;
      return userInfo ? userInfo.id : null;
    },
  },
  async mounted() {
    await this.loadUserInfo();

    // 检查是否有查询参数（从读者管理页面跳转过来）
    const query = this.$route.query;
    if (query.userName) {
      this.searchForm.userName = query.userName;
      console.log('从读者管理页面跳转，自动设置借阅人:', query.userName);
    }

    await this.loadBorrowRecords();
  },
  methods: {
    async loadUserInfo() {
      try {
        const userInfoStr = localStorage.getItem('userInfo');
        if (userInfoStr) {
          this.localUserInfo = JSON.parse(userInfoStr);
          console.log('从本地存储加载用户信息:', this.localUserInfo);
          return;
        }

        if (this.$store.state.user.userInfo) {
          this.localUserInfo = this.$store.state.user.userInfo;
          console.log('从Vuex加载用户信息:', this.localUserInfo);
          return;
        }

        console.warn('无法获取用户信息');
      } catch (error) {
        console.error('加载用户信息失败:', error);
      }
    },

    async loadBorrowRecords() {
      try {
        this.loading = true;

        const params = {
          page: this.pagination.currentPage,
          size: this.pagination.pageSize,
        };

        // 映射搜索条件到查询参数
        if (this.searchForm.bookTitle) {
          params.bookTitle = this.searchForm.bookTitle;
        }

        // 管理员可以按用户名搜索，普通用户只能看到自己的数据
        if (this.isAdmin && this.searchForm.userName) {
          params.userName = this.searchForm.userName; // 改为 userName
        }

        if (this.searchForm.status !== '') {
          params.status = this.searchForm.status;
        }

        // 如果不是管理员，强制设置当前用户ID
        if (!this.isAdmin) {
          if (this.currentUserId) {
            params.userId = this.currentUserId;
            console.log('设置查询用户ID:', this.currentUserId);
          } else {
            console.warn('无法获取用户信息，显示空数据');
            this.borrowRecords = [];
            this.pagination.total = 0;
            this.$message.warning('无法获取用户信息，请检查登录状态');
            return;
          }
        }

        console.log('查询参数:', params);
        const response = await getBorrowRecordsPage(params);

        if (response.code === 200) {
          this.borrowRecords = response.data.records || [];
          this.pagination.total = response.data.total || 0;
          console.log('获取借阅记录成功:', this.borrowRecords.length, '条');

          // 调试：打印第一条记录查看数据结构
          if (this.borrowRecords.length > 0) {
            console.log('第一条记录数据:', this.borrowRecords[0]);
          }

          // 安全验证：确保普通用户只能看到自己的数据
          if (!this.isAdmin) {
            this.validateUserDataAccess();
          }
        } else {
          this.$message.error('获取借阅记录失败');
        }
      } catch (error) {
        console.error('加载借阅记录失败:', error);
        this.$message.error('加载借阅记录失败');
      } finally {
        this.loading = false;
      }
    },

    // 验证普通用户数据访问权限
    validateUserDataAccess() {
      const currentUserId = this.currentUserId;
      if (!currentUserId) return;

      const invalidRecords = this.borrowRecords.filter(
        (record) => record.userId && record.userId !== currentUserId,
      );

      if (invalidRecords.length > 0) {
        console.warn('发现不属于当前用户的记录，已过滤');
        this.borrowRecords = this.borrowRecords.filter(
          (record) => record.userId && record.userId === currentUserId,
        );
        this.pagination.total = this.borrowRecords.length;
      }
    },

    handleSearch() {
      this.pagination.currentPage = 1;
      this.loadBorrowRecords();
    },

    handleReset() {
      this.searchForm = {
        userName: '', // 改为 userName
        bookTitle: '',
        status: '',
      };
      this.pagination.currentPage = 1;
      this.loadBorrowRecords();
    },

    handleSizeChange(size) {
      this.pagination.pageSize = size;
      this.pagination.currentPage = 1;
      this.loadBorrowRecords();
    },

    handlePageChange(page) {
      this.pagination.currentPage = page;
      this.loadBorrowRecords();
    },

    async handleReturn(record) {
      try {
        // 安全验证：确保普通用户只能操作自己的记录
        if (!this.isAdmin && record.userId !== this.currentUserId) {
          this.$message.warning('您只能操作自己的借阅记录');
          return;
        }

        await this.$confirm('确定要归还这本图书吗？', '确认归还', {
          type: 'warning',
        });

        const response = await returnBook(record.id);
        if (response.code === 200) {
          this.$message.success('归还成功');
          this.loadBorrowRecords();
        } else {
          this.$message.error(response.message || '归还失败');
        }
      } catch (error) {
        if (error !== 'cancel') {
          this.$message.error('归还失败');
        }
      }
    },

    async handleRenew(record) {
      try {
        // 安全验证：确保普通用户只能操作自己的记录
        if (!this.isAdmin && record.userId !== this.currentUserId) {
          this.$message.warning('您只能操作自己的借阅记录');
          return;
        }

        await this.$confirm('确定要续借这本图书吗？', '确认续借', {
          type: 'warning',
        });

        const response = await renewBook(record.id, 15);
        if (response.code === 200) {
          this.$message.success('续借成功');
          this.loadBorrowRecords();
        } else {
          this.$message.error(response.message || '续借失败');
        }
      } catch (error) {
        if (error !== 'cancel') {
          this.$message.error('续借失败');
        }
      }
    },

    goToBookSearch() {
      this.$router.push('/books/search');
    },

    getStatusType(status) {
      const typeMap = {
        0: 'primary',
        1: 'success',
        2: 'danger',
      };
      return typeMap[status] || 'info';
    },

    getStatusText(status) {
      const textMap = {
        0: '借阅中',
        1: '已归还',
        2: '逾期',
      };
      return textMap[status] || '未知';
    },

    formatDate(date) {
      if (!date) return '-';
      return new Date(date).toLocaleDateString('zh-CN');
    },
  },
};
</script>

<style scoped>
.borrow-management-container {
  padding: 20px;
}

.search-section {
  margin-bottom: 20px;
}

.clearfix:after {
  content: '';
  display: table;
  clear: both;
}
</style>
