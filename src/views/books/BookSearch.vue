<template>
  <div class="book-search">
    <el-card>
      <!-- 搜索条件 -->
      <div slot="header" class="search-header">
        <span>图书检索</span>
        <el-button
          type="primary"
          icon="el-icon-search"
          :loading="loading"
          @click="handleSearch"
        >
          搜索
        </el-button>
      </div>

      <!-- 搜索表单 -->
      <el-form ref="searchForm" :model="searchForm" label-width="80px">
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="图书名称" prop="title">
              <el-input
                v-model="searchForm.title"
                placeholder="请输入图书名称"
                clearable
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="作者" prop="author">
              <el-input
                v-model="searchForm.author"
                placeholder="请输入作者"
                clearable
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="ISBN" prop="isbn">
              <el-input
                v-model="searchForm.isbn"
                placeholder="请输入ISBN"
                clearable
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="分类" prop="category">
              <el-select
                v-model="searchForm.category"
                placeholder="请选择分类"
                clearable
                style="width: 100%"
                :loading="categoryLoading"
              >
                <el-option
                  v-for="category in categoryList"
                  :key="category.id"
                  :label="category.name"
                  :value="category.name"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="出版社" prop="publisher">
              <el-input
                v-model="searchForm.publisher"
                placeholder="请输入出版社"
                clearable
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="状态" prop="status">
              <el-select
                v-model="searchForm.status"
                placeholder="请选择状态"
                clearable
                style="width: 100%"
              >
                <el-option label="可借阅" :value="1" />
                <el-option label="不可借阅" :value="0" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>

      <!-- 搜索结果 -->
      <div class="search-results">
        <div class="result-header">
          <span>搜索结果 ({{ total }})</span>
          <el-button type="text" :disabled="loading" @click="resetSearch">
            重置条件
          </el-button>
        </div>

        <el-table v-loading="loading" :data="bookList" empty-text="暂无数据">
          <el-table-column prop="cover" label="封面" width="80">
            <template slot-scope="scope">
              <el-image
                v-if="scope.row.coverImage || scope.row.cover"
                :src="scope.row.coverImage || scope.row.cover"
                :alt="scope.row.title"
                style="width: 50px; height: 70px"
                fit="cover"
              >
                <div slot="error" class="image-slot">
                  <i class="el-icon-picture-outline" />
                </div>
              </el-image>
              <div v-else class="image-slot">
                <i class="el-icon-picture-outline" />
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="title" label="图书名称" min-width="200">
            <template slot-scope="scope">
              <div class="book-title">
                {{ scope.row.title }}
              </div>
              <div class="book-author">
                {{ scope.row.author }}
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="isbn" label="ISBN" width="150" />
          <el-table-column prop="category" label="分类" width="120" />
          <el-table-column prop="publisher" label="出版社" width="150" />
          <el-table-column prop="publishDate" label="出版日期" width="120" />
          <el-table-column prop="status" label="状态" width="100">
            <template slot-scope="scope">
              <el-tag
                :type="scope.row.status === 1 ? 'success' : 'danger'"
                size="small"
              >
                {{ scope.row.status === 1 ? '可借阅' : '不可借阅' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="100">
            <template slot-scope="scope">
              <el-button
                type="primary"
                size="mini"
                @click="handleViewDetail(scope.row)"
              >
                详情
              </el-button>
            </template>
          </el-table-column>
        </el-table>

        <!-- 分页 -->
        <div class="pagination-container">
          <el-pagination
            :current-page="pagination.currentPage"
            :page-sizes="[10, 20, 50, 100]"
            :page-size="pagination.pageSize"
            layout="total, sizes, prev, pager, next, jumper"
            :total="total"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </div>
      </div>
    </el-card>
  </div>
</template>

<script>
import request from '@/utils/request';

export default {
  name: 'BookSearch',
  data() {
    return {
      loading: false,
      categoryLoading: false,
      searchForm: {
        title: '',
        author: '',
        isbn: '',
        category: '',
        publisher: '',
        status: '',
      },
      bookList: [],
      categoryList: [],
      total: 0,
      pagination: {
        currentPage: 1,
        pageSize: 10,
      },
    };
  },
  async mounted() {
    await this.loadCategories();
    this.handleSearch();
  },
  methods: {
    // 在methods中添加状态验证方法
    validateStatusValue(status) {
      if (status === null || status === undefined || status === '') {
        return null;
      }

      // 确保是数字类型
      const numStatus = Number(status);
      return isNaN(numStatus) ? null : numStatus;
    },

    // 加载分类数据
    async loadCategories() {
      try {
        this.categoryLoading = true;
        const res = await request.get('/category/list');
        if (res.code === 200) {
          this.categoryList = res.data || [];
        } else {
          console.error('获取分类失败:', res.message);
          this.categoryList = [];
          this.$message.error('获取分类数据失败');
        }
      } catch (error) {
        console.error('加载分类数据失败:', error);
        this.categoryList = [];
        this.$message.error('加载分类数据失败');
      } finally {
        this.categoryLoading = false;
      }
    },

    // 搜索
    async handleSearch() {
      try {
        this.loading = true;

        // 构建统一的搜索参数
        const params = {
          page: this.pagination.currentPage,
          size: this.pagination.pageSize,
        };

        // 修改参数映射，匹配后端接口期望的参数名
        if (this.searchForm.title) params.keyword = this.searchForm.title;
        if (this.searchForm.author) params.author = this.searchForm.author;
        if (this.searchForm.isbn) params.keyword = this.searchForm.isbn; // ISBN也映射到keyword
        if (this.searchForm.category)
          params.category = this.searchForm.category;
        if (this.searchForm.publisher)
          params.publisher = this.searchForm.publisher;

        // 使用验证后的状态值
        const validatedStatus = this.validateStatusValue(
          this.searchForm.status,
        );
        if (validatedStatus !== null) {
          params.status = validatedStatus;
        }

        console.log('修改后的请求参数:', params);

        const res = await request.get('/api/books/page', { params });

        if (res.code === 200) {
          const pageData = res.data;
          if (pageData && pageData.records) {
            this.bookList = pageData.records;
            this.total = pageData.total || 0;

            if (this.bookList.length === 0) {
              this.$message.info('没有找到符合条件的图书');
            } else {
              this.$message.success(`找到 ${this.total} 本图书`);
            }
          } else {
            this.bookList = [];
            this.total = 0;
            this.$message.info('没有找到符合条件的图书');
          }
        } else {
          this.$message.error(res.message || '搜索失败');
          this.bookList = [];
          this.total = 0;
        }
      } catch (error) {
        console.error('搜索失败:', error);
        this.$message.error('搜索失败，请检查网络连接');
        this.bookList = [];
        this.total = 0;
      } finally {
        this.loading = false;
      }
    },

    // 状态值标准化方法
    normalizeStatus(status) {
      if (status === null || status === undefined) return 0;

      // 如果状态是字符串，转换为数字
      if (typeof status === 'string') {
        if (
          status === '1' ||
          status.toLowerCase() === 'true' ||
          status.toLowerCase() === 'available'
        ) {
          return 1;
        } else {
          return 0;
        }
      }

      // 如果状态是布尔值，转换为数字
      if (typeof status === 'boolean') {
        return status ? 1 : 0;
      }

      // 如果状态是数字，确保是 0 或 1
      return Number(status) === 1 ? 1 : 0;
    },

    resetSearch() {
      this.searchForm = {
        title: '',
        author: '',
        isbn: '',
        category: '',
        publisher: '',
        status: '',
      };
      this.pagination.currentPage = 1;
      this.handleSearch();
    },

    handleSizeChange(size) {
      this.pagination.pageSize = size;
      this.pagination.currentPage = 1;
      this.handleSearch();
    },

    handleCurrentChange(page) {
      this.pagination.currentPage = page;
      this.handleSearch();
    },

    handleViewDetail(row) {
      this.$router.push(`/books/${row.id}`);
    },
  },
};
</script>

<style scoped>
.book-search {
  padding: 20px;
}

.search-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.search-results {
  margin-top: 20px;
}

.result-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.book-title {
  font-weight: bold;
  margin-bottom: 4px;
}

.book-author {
  font-size: 12px;
  color: #909399;
}

.pagination-container {
  margin-top: 20px;
  text-align: right;
}

.image-slot {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  height: 100%;
  background: #f5f7fa;
  color: #909399;
}

.el-table >>> .el-table__row {
  cursor: default;
}

.el-table >>> .el-table__row:hover {
  background-color: #f5f7fa;
}

@media (max-width: 768px) {
  .book-search {
    padding: 10px;
  }

  .search-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }

  .el-col {
    margin-bottom: 10px;
  }
}
</style>
