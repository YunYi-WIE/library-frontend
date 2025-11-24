<template>
  <div class="library-home">
    <!-- 顶部导航栏 -->
    <el-header class="header">
      <div class="header-content">
        <h1 class="logo">智慧图书馆管理系统</h1>
        <div class="user-info">
          <span class="welcome-text">
            欢迎，{{ userInfo.realName || userInfo.username }}
          </span>

          <!-- 用户角色标识 -->
          <el-tag
            v-if="userInfo.role === 1"
            type="danger"
            size="small"
            class="role-tag"
          >
            <i class="el-icon-s-custom"></i> 管理员
          </el-tag>
          <el-tag v-else type="info" size="small" class="role-tag">
            <i class="el-icon-user"></i> 普通用户
          </el-tag>

          <el-dropdown @command="handleUserCommand">
            <span class="el-dropdown-link">
              <el-avatar :size="32" :src="userInfo.avatar">
                <i v-if="!userInfo.avatar" class="el-icon-user-solid"></i>
              </el-avatar>
            </span>
            <el-dropdown-menu slot="dropdown">
              <el-dropdown-item command="profile">
                <i class="el-icon-user"></i> 个人中心
              </el-dropdown-item>
              <el-dropdown-item command="logout" divided>
                <i class="el-icon-switch-button"></i> 退出登录
              </el-dropdown-item>
            </el-dropdown-menu>
          </el-dropdown>
        </div>
      </div>
    </el-header>

    <!-- 主要内容区域 -->
    <el-main class="main-content">
      <!-- 欢迎信息 -->
      <section class="welcome-section">
        <el-card>
          <div class="welcome-content">
            <h2>欢迎回来，{{ userInfo.realName || userInfo.username }}！</h2>
            <p>今天是 {{ currentDate }}，祝您阅读愉快！</p>
            <div class="user-role-info">
              <!-- 用户角色标识 -->
              <el-tag
                v-if="userInfo.role === 1"
                type="danger"
                effect="dark"
                class="role-badge"
              >
                <i class="el-icon-s-custom"></i> 系统管理员
              </el-tag>
              <el-tag v-else type="info" effect="dark" class="role-badge">
                <i class="el-icon-user"></i> 普通读者
              </el-tag>

              <span class="login-time">登录时间：{{ loginTime }}</span>
            </div>
          </div>
        </el-card>
      </section>

      <!-- 统计卡片 -->
      <section class="stats-section">
        <el-row :gutter="20">
          <el-col :xs="12" :sm="6" :md="6">
            <el-card class="stat-card">
              <div class="stat-content">
                <div class="stat-icon" style="color: #409eff">
                  <i class="el-icon-reading"></i>
                </div>
                <div class="stat-info">
                  <div class="stat-value">{{ stats.totalBooks }}</div>
                  <div class="stat-title">总藏书量</div>
                  <div class="stat-subtitle" v-if="userInfo.role === 1">
                    系统总藏书
                  </div>
                  <div class="stat-subtitle" v-else>可借阅图书总数</div>
                </div>
              </div>
            </el-card>
          </el-col>
          <el-col :xs="12" :sm="6" :md="6">
            <el-card class="stat-card">
              <div class="stat-content">
                <div class="stat-icon" style="color: #67c23a">
                  <i class="el-icon-notebook-2"></i>
                </div>
                <div class="stat-info">
                  <div class="stat-value">{{ stats.borrowedBooks }}</div>
                  <div class="stat-title">
                    {{ userInfo.role === 1 ? '在借图书' : '我的在借' }}
                  </div>
                  <div class="stat-subtitle" v-if="userInfo.role === 1">
                    系统当前借出
                  </div>
                  <div class="stat-subtitle" v-else>个人借阅中</div>
                </div>
              </div>
            </el-card>
          </el-col>
          <el-col :xs="12" :sm="6" :md="6">
            <el-card class="stat-card">
              <div class="stat-content">
                <div class="stat-icon" style="color: #e6a23c">
                  <i class="el-icon-date"></i>
                </div>
                <div class="stat-info">
                  <div class="stat-value">{{ stats.todayBorrows }}</div>
                  <div class="stat-title">
                    {{ userInfo.role === 1 ? '今日借阅' : '今日借阅' }}
                  </div>
                  <div class="stat-subtitle" v-if="userInfo.role === 1">
                    系统今日借阅
                  </div>
                  <div class="stat-subtitle" v-else>个人今日借阅</div>
                </div>
              </div>
            </el-card>
          </el-col>
          <el-col :xs="12" :sm="6" :md="6">
            <el-card class="stat-card">
              <div class="stat-content">
                <div class="stat-icon" style="color: #f56c6c">
                  <i class="el-icon-warning"></i>
                </div>
                <div class="stat-info">
                  <div class="stat-value">{{ stats.overdueBooks }}</div>
                  <div class="stat-title">
                    {{ userInfo.role === 1 ? '逾期未还' : '我的逾期' }}
                  </div>
                  <div class="stat-subtitle" v-if="userInfo.role === 1">
                    系统逾期未还
                  </div>
                  <div class="stat-subtitle" v-else>个人逾期未还</div>
                </div>
              </div>
            </el-card>
          </el-col>
        </el-row>
      </section>

      <!-- 功能快捷入口 -->
      <section class="quick-actions">
        <h2>快捷操作</h2>
        <el-row :gutter="20">
          <el-col
            v-for="action in filteredQuickActions"
            :key="action.name"
            :xs="12"
            :sm="6"
            :md="4"
          >
            <el-card
              class="action-card"
              shadow="hover"
              @click.native="handleAction(action)"
              :class="{ 'admin-only': action.requiresAdmin }"
            >
              <div class="action-content">
                <div class="action-icon" :style="{ color: action.color }">
                  <i :class="action.icon"></i>
                </div>
                <div class="action-name">{{ action.name }}</div>
                <div class="action-desc">{{ action.description }}</div>
                <el-tag
                  v-if="action.requiresAdmin"
                  type="danger"
                  size="mini"
                  class="admin-tag"
                >
                  管理员
                </el-tag>
              </div>
            </el-card>
          </el-col>
        </el-row>
      </section>

      <!-- 最近借阅记录 -->
      <section class="recent-records">
        <el-card>
          <div slot="header" class="card-header">
            <span>
              {{ userInfo.role === 1 ? '最近借阅记录' : '我的最近借阅' }}
            </span>
            <el-button type="primary" size="small" @click="goToBorrowRecords">
              查看全部
            </el-button>
          </div>
          <el-table
            :data="recentRecords"
            v-loading="loading"
            empty-text="暂无借阅记录"
          >
            <!-- 管理员显示读者姓名 -->
            <el-table-column
              v-if="userInfo.role === 1"
              prop="username"
              label="借阅人"
              width="120"
            ></el-table-column>

            <el-table-column
              prop="bookTitle"
              label="图书名称"
              min-width="200"
            ></el-table-column>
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
            <el-table-column prop="status" label="状态" width="100">
              <template slot-scope="scope">
                <el-tag :type="getStatusType(scope.row.status)" size="small">
                  {{ getStatusText(scope.row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="120">
              <template slot-scope="scope">
                <el-button
                  v-if="scope.row.status === 0 && userInfo.role !== 1"
                  type="text"
                  size="mini"
                  @click="handleReturnBook(scope.row)"
                >
                  归还
                </el-button>
                <el-button
                  v-if="scope.row.status === 0 && userInfo.role !== 1"
                  type="text"
                  size="mini"
                  @click="handleRenewBook(scope.row)"
                >
                  续借
                </el-button>
                <span
                  v-if="scope.row.status !== 0"
                  style="color: #909399; font-size: 12px"
                >
                  无操作
                </span>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </section>

      <!-- 系统公告（管理员可见） -->
      <section class="announcement-section" v-if="userInfo.role === 1">
        <el-card>
          <div slot="header" class="card-header">
            <span><i class="el-icon-megaphone"></i> 系统公告</span>
            <el-button type="text" @click="handleAddAnnouncement">
              发布公告
            </el-button>
          </div>
          <div class="announcement-content">
            <p>欢迎使用智慧图书馆管理系统！当前系统运行正常。</p>
            <p>管理员可以管理图书、用户和借阅记录。</p>
            <p>
              当前系统统计：总藏书 {{ stats.totalBooks }} 本，在借图书
              {{ stats.borrowedBooks }} 本。
            </p>
          </div>
        </el-card>
      </section>
    </el-main>
  </div>
</template>

<script>
import {
  getHomeStats,
  getRecentBorrowRecords,
  returnBook,
  renewBook,
  getUserOverdueCount,
} from '@/api/home';
import { getBorrowRecordsPage } from '@/api/borrow'; // 从正确的路径导入
import { logout } from '@/api/user';

export default {
  name: 'LibraryHome',
  data() {
    return {
      userInfo: {
        id: '',
        username: '',
        realName: '',
        phone: '',
        email: '',
        role: 0,
        status: 1,
        avatar: '',
        createTime: '',
        updateTime: '',
      },
      stats: {
        totalBooks: 0,
        borrowedBooks: 0,
        todayBorrows: 0,
        overdueBooks: 0,
      },
      quickActions: [
        {
          name: '图书检索',
          icon: 'el-icon-search',
          path: '/books/search',
          description: '查找您想要的图书',
          color: '#409EFF',
          requiresAdmin: false,
        },
        {
          name: '借阅管理',
          icon: 'el-icon-tickets',
          path: '/borrow-management',
          description: '管理我的借阅记录',
          color: '#67C23A',
          requiresAdmin: false,
        },
        {
          name: '图书入库',
          icon: 'el-icon-circle-plus',
          path: '/books/add',
          description: '添加新图书到系统',
          color: '#E6A23C',
          requiresAdmin: true,
        },
        {
          name: '读者管理',
          icon: 'el-icon-user',
          path: '/readers/manage',
          description: '管理系统用户信息',
          color: '#909399',
          requiresAdmin: true,
        },
        {
          name: '报表统计',
          icon: 'el-icon-data-analysis',
          path: '/reports',
          description: '查看系统统计数据',
          color: '#F56C6C',
          requiresAdmin: true,
        },
        {
          name: '系统设置',
          icon: 'el-icon-setting',
          path: '/settings',
          description: '系统参数配置',
          color: '#9C27B0',
          requiresAdmin: true,
        },
      ],
      recentRecords: [],
      loading: false,
      currentDate: '',
      loginTime: '',
    };
  },
  computed: {
    filteredQuickActions() {
      return this.quickActions.filter((action) => {
        if (this.userInfo.role === 1) return true;
        return !action.requiresAdmin;
      });
    },
    isAdmin() {
      return this.userInfo && this.userInfo.role === 1;
    },
  },
  async mounted() {
    await this.checkAuthAndLoadData();
    this.updateCurrentDate();
    this.setLoginTime();
  },
  methods: {
    async checkAuthAndLoadData() {
      const token = localStorage.getItem('token');
      if (!token) {
        this.$router.push('/login');
        return;
      }

      await this.loadUserInfo();
      await this.loadHomeData();
      this.setLoginTime();
    },

    async loadUserInfo() {
      try {
        const userInfoStr = localStorage.getItem('userInfo');
        if (userInfoStr) {
          this.userInfo = JSON.parse(userInfoStr);
          if (this.userInfo.role === undefined || this.userInfo.role === null) {
            this.userInfo.role = 0;
          }
        }
      } catch (error) {
        console.error('加载用户信息失败:', error);
        this.setDefaultUserInfo();
      }
    },

    setDefaultUserInfo() {
      this.userInfo = {
        id: 'unknown',
        username: '用户',
        realName: '用户',
        phone: '',
        email: '',
        role: 0,
        status: 1,
        avatar: '',
        createTime: '',
        updateTime: '',
      };
    },

    async loadHomeData() {
      try {
        this.loading = true;

        if (this.userInfo.role === 1) {
          // 管理员：获取系统全局统计数据
          await this.loadAdminStats();
        } else {
          // 普通用户：获取个人统计数据
          await this.loadPersonalStats();
        }

        await this.loadRecentRecords();
      } catch (error) {
        console.error('数据加载失败:', error);
        this.setDefaultStats();
      } finally {
        this.loading = false;
      }
    },

    // 管理员获取系统统计数据
    async loadAdminStats() {
      try {
        const statsResponse = await getHomeStats();
        if (statsResponse.code === 200) {
          const statsData = statsResponse.data;
          this.stats = {
            totalBooks: statsData.totalBooks || 0,
            borrowedBooks: statsData.borrowedBooks || 0,
            todayBorrows: statsData.todayBorrows || 0,
            overdueBooks: statsData.overdueBooks || 0,
          };
          console.log('管理员统计数据:', this.stats);
        } else {
          throw new Error(statsResponse.message || '获取统计数据失败');
        }
      } catch (error) {
        console.error('管理员统计加载失败:', error);
        throw error;
      }
    },

    // 普通用户获取个人统计数据
    async loadPersonalStats() {
      try {
        if (!this.userInfo.id || this.userInfo.id === 'unknown') {
          console.warn('用户ID不存在，无法获取个人统计数据');
          this.setDefaultStats();
          return;
        }

        // 使用分页查询API获取用户的借阅记录
        await this.calculatePersonalStats();
      } catch (error) {
        console.error('加载个人统计失败:', error);
        this.setDefaultStats();
      }
    },

    // 计算个人统计数据（完整修复版）
    async calculatePersonalStats() {
      try {
        console.log('开始计算个人统计数据...');

        // 1. 获取系统总藏书量
        let totalBooks = 0;
        try {
          const statsResponse = await getHomeStats();
          if (statsResponse.code === 200) {
            totalBooks = statsResponse.data.totalBooks || 0;
            console.log('获取总藏书量成功:', totalBooks);
          } else {
            console.warn('获取总藏书量失败:', statsResponse.message);
          }
        } catch (error) {
          console.warn('获取总藏书量异常:', error);
        }

        // 2. 获取逾期数量
        let overdueBooks = 0;
        try {
          console.log('调用专用逾期数量接口...');
          const overdueResponse = await getUserOverdueCount(this.userInfo.id);
          console.log('逾期数量接口响应:', overdueResponse);

          if (overdueResponse.code === 200) {
            // 关键修复：确保提取的是 data 字段的值
            overdueBooks =
              typeof overdueResponse.data === 'number'
                ? overdueResponse.data
                : 0;
            console.log('专用接口获取逾期数量成功:', overdueBooks);
          } else {
            console.warn(
              '专用接口返回失败，使用计算方式:',
              overdueResponse.message,
            );
            overdueBooks = await this.calculateOverdueBooks();
          }
        } catch (error) {
          console.warn('专用接口调用异常，使用计算方式:', error);
          overdueBooks = await this.calculateOverdueBooks();
        }

        // 3. 获取借阅记录并计算其他统计
        const allRecords = await this.getUserBorrowRecords();
        console.log('获取到借阅记录数量:', allRecords.length);

        const today = new Date().toLocaleDateString('zh-CN');
        let borrowedBooks = 0;
        let todayBorrows = 0;

        allRecords.forEach((record) => {
          // 借阅中的图书
          if (record.status === 0 && !record.actualReturnDate) {
            borrowedBooks++;
          }

          // 今日借阅
          if (record.borrowDate) {
            const borrowDate = new Date(record.borrowDate).toLocaleDateString(
              'zh-CN',
            );
            if (borrowDate === today) {
              todayBorrows++;
            }
          }
        });

        // 4. 设置最终统计结果
        this.stats = {
          totalBooks: totalBooks,
          borrowedBooks: borrowedBooks,
          todayBorrows: todayBorrows,
          overdueBooks: overdueBooks,
        };

        console.log('个人统计数据最终结果:', this.stats);
      } catch (error) {
        console.error('计算个人统计失败:', error);
        // 设置默认值
        this.stats = {
          totalBooks: 0,
          borrowedBooks: 0,
          todayBorrows: 0,
          overdueBooks: 0,
        };
        throw error;
      }
    },

    // 计算逾期图书数量（备用方法）
    async calculateOverdueBooks() {
      try {
        console.log('使用计算方式获取逾期数量，用户ID:', this.userInfo.id);

        const allRecords = await this.getUserBorrowRecords();
        const currentDate = new Date();

        let overdueCount = 0;
        allRecords.forEach((record) => {
          if (
            record.status === 0 &&
            !record.actualReturnDate &&
            record.returnDate
          ) {
            const returnDate = new Date(record.returnDate);
            if (returnDate < currentDate) {
              overdueCount++;
            }
          }
        });

        console.log('计算得到的逾期数量:', overdueCount);
        return overdueCount;
      } catch (error) {
        console.error('计算逾期图书失败:', error);
        return 0;
      }
    },

    // 获取用户的所有借阅记录
    async getUserBorrowRecords() {
      try {
        if (!this.userInfo.id) {
          console.warn('用户ID不存在，无法获取借阅记录');
          return [];
        }

        // 使用分页查询获取用户的所有借阅记录
        const response = await getBorrowRecordsPage({
          page: 1,
          size: 1000, // 获取足够多的记录
          userId: this.userInfo.id, // 关键：只查询当前用户的记录
        });

        if (response.code === 200) {
          console.log(
            '获取用户借阅记录成功，数量:',
            response.data.records?.length || 0,
          );
          return response.data.records || [];
        } else {
          console.warn('获取用户借阅记录失败:', response.message);
          return [];
        }
      } catch (error) {
        console.error('获取用户借阅记录异常:', error);
        return [];
      }
    },

    // 加载最近借阅记录
    async loadRecentRecords() {
      try {
        const recordsResponse = await getRecentBorrowRecords({
          days: 7,
          limit: 5,
          userId: this.userInfo.role === 1 ? null : this.userInfo.id, // 管理员看全部，普通用户只看自己的
        });

        if (recordsResponse.code === 200) {
          this.recentRecords = recordsResponse.data || [];
          console.log('最近借阅记录加载成功:', this.recentRecords.length, '条');
        } else {
          throw new Error(recordsResponse.message || '获取借阅记录失败');
        }
      } catch (error) {
        console.error('加载最近借阅记录失败:', error);
        throw error;
      }
    },

    setDefaultStats() {
      this.stats = {
        totalBooks: 0,
        borrowedBooks: 0,
        todayBorrows: 0,
        overdueBooks: 0,
      };
    },

    handleAction(action) {
      const token = localStorage.getItem('token');
      if (!token) {
        this.$router.push('/login');
        return;
      }

      if (action.requiresAdmin && !this.isAdmin) {
        this.$message.warning('需要管理员权限才能访问此功能');
        return;
      }

      this.$router.push(action.path);
    },

    handleUserCommand(command) {
      if (command === 'logout') {
        this.handleLogout();
      } else if (command === 'profile') {
        this.$router.push('/profile');
      }
    },

    async handleLogout() {
      try {
        await this.$confirm('确定要退出登录吗？', '提示', {
          type: 'warning',
        });

        await logout();
        localStorage.removeItem('token');
        localStorage.removeItem('userInfo');

        if (this.$store && this.$store.commit) {
          this.$store.commit('user/CLEAR_USER_INFO');
        }

        this.$message.success('退出成功');
        this.$router.push('/login');
      } catch (error) {
        if (error !== 'cancel') {
          localStorage.removeItem('token');
          localStorage.removeItem('userInfo');

          if (this.$store && this.$store.commit) {
            this.$store.commit('user/CLEAR_USER_INFO');
          }

          this.$router.push('/login');
        }
      }
    },

    goToBorrowRecords() {
      this.$router.push('/borrow-management');
    },

    async handleReturnBook(record) {
      try {
        await this.$confirm(`确定要归还《${record.bookTitle}》吗？`, '提示', {
          type: 'warning',
        });

        const response = await returnBook(record.id);
        if (response.code === 200) {
          this.$message.success('归还成功');
          await this.loadHomeData(); // 重新加载数据更新统计
        } else {
          this.$message.error(response.message || '归还失败');
        }
      } catch (error) {
        if (error !== 'cancel') {
          this.$message.error('归还失败');
        }
      }
    },

    async handleRenewBook(record) {
      try {
        await this.$confirm(`确定要续借《${record.bookTitle}》吗？`, '提示', {
          type: 'warning',
        });

        const response = await renewBook(record.id, 15);
        if (response.code === 200) {
          this.$message.success('续借成功');
          await this.loadHomeData(); // 重新加载数据更新统计
        } else {
          this.$message.error(response.message || '续借失败');
        }
      } catch (error) {
        if (error !== 'cancel') {
          this.$message.error('续借失败');
        }
      }
    },

    handleAddAnnouncement() {
      this.$message.info('公告发布功能开发中');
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

    updateCurrentDate() {
      const now = new Date();
      const year = now.getFullYear();
      const month = now.getMonth() + 1;
      const day = now.getDate();
      const week = ['日', '一', '二', '三', '四', '五', '六'][now.getDay()];
      this.currentDate = `${year}年${month}月${day}日 星期${week}`;
    },

    setLoginTime() {
      const now = new Date();
      this.loginTime = now.toLocaleString('zh-CN');
    },
  },
};
</script>

<style scoped>
.library-home {
  min-height: 100vh;
  background-color: #f5f7fa;
}

.header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 0 20px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 64px;
  max-width: 1200px;
  margin: 0 auto;
}

.logo {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.welcome-text {
  font-size: 14px;
}

.role-tag {
  font-weight: bold;
}

.el-dropdown-link {
  cursor: pointer;
  display: flex;
  align-items: center;
}

.main-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.welcome-section {
  margin-bottom: 24px;
}

.welcome-content h2 {
  color: #303133;
  margin-bottom: 8px;
  font-size: 24px;
}

.welcome-content p {
  color: #606266;
  margin-bottom: 12px;
  font-size: 16px;
}

.user-role-info {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-top: 12px;
}

.role-badge {
  font-size: 14px;
  font-weight: bold;
}

.login-time {
  color: #909399;
  font-size: 14px;
}

.stats-section {
  margin-bottom: 24px;
}

.stat-card {
  margin-bottom: 0;
}

.stat-content {
  display: flex;
  align-items: center;
  padding: 8px 0;
}

.stat-icon {
  font-size: 48px;
  margin-right: 16px;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 32px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 4px;
}

.stat-title {
  font-size: 14px;
  color: #909399;
  font-weight: 500;
}

.stat-subtitle {
  font-size: 12px;
  color: #c0c4cc;
  margin-top: 2px;
}

.quick-actions {
  margin-bottom: 24px;
}

.quick-actions h2 {
  margin-bottom: 16px;
  color: #303133;
  font-size: 20px;
}

.action-card {
  cursor: pointer;
  text-align: center;
  transition: all 0.3s;
  margin-bottom: 0;
  position: relative;
}

.action-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.action-card.admin-only {
  border-left: 4px solid #f56c6c;
}

.action-content {
  padding: 20px 0;
  position: relative;
}

.action-icon {
  font-size: 48px;
  margin-bottom: 12px;
}

.action-name {
  font-size: 16px;
  color: #606266;
  font-weight: 500;
  margin-bottom: 8px;
}

.action-desc {
  font-size: 12px;
  color: #909399;
  margin-bottom: 8px;
}

.admin-tag {
  position: absolute;
  top: 10px;
  right: 10px;
}

.recent-records {
  margin-bottom: 24px;
}

.announcement-section {
  margin-bottom: 24px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.announcement-content p {
  margin-bottom: 8px;
  color: #606266;
  line-height: 1.6;
}

.recent-records {
  margin-bottom: 24px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
}

.book-title-text {
  font-weight: 500;
  color: #303133;
}

.action-buttons {
  display: flex;
  gap: 8px;
  justify-content: center;
}

.no-action {
  color: #909399;
  font-size: 12px;
}

.empty-state {
  text-align: center;
  padding: 40px 0;
  color: #909399;
}

.empty-state i {
  font-size: 48px;
  margin-bottom: 16px;
  display: block;
}

.empty-state p {
  margin: 0;
  font-size: 14px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .card-header {
    flex-direction: column;
    gap: 12px;
    align-items: flex-start;
  }

  .action-buttons {
    flex-direction: column;
  }
}
</style>
