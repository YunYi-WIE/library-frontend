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
            <i class="el-icon-s-custom" /> 管理员
          </el-tag>
          <el-tag v-else type="info" size="small" class="role-tag">
            <i class="el-icon-user" /> 普通用户
          </el-tag>

          <el-dropdown @command="handleUserCommand">
            <span class="el-dropdown-link">
              <el-avatar :size="32" :src="userInfo.avatar">
                <i v-if="!userInfo.avatar" class="el-icon-user-solid" />
              </el-avatar>
            </span>
            <el-dropdown-menu slot="dropdown">
              <el-dropdown-item command="profile">
                <i class="el-icon-user" /> 个人中心
              </el-dropdown-item>
              <el-dropdown-item command="logout" divided>
                <i class="el-icon-switch-button" /> 退出登录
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
                <i class="el-icon-s-custom" /> 系统管理员
              </el-tag>
              <el-tag v-else type="info" effect="dark" class="role-badge">
                <i class="el-icon-user" /> 普通读者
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
                  <i class="el-icon-reading" />
                </div>
                <div class="stat-info">
                  <div class="stat-value">
                    {{ stats.totalBooks }}
                  </div>
                  <div class="stat-title">总藏书量</div>
                  <div v-if="userInfo.role === 1" class="stat-subtitle">
                    系统总藏书
                  </div>
                  <div v-else class="stat-subtitle">可借阅图书总数</div>
                </div>
              </div>
            </el-card>
          </el-col>
          <el-col :xs="12" :sm="6" :md="6">
            <el-card class="stat-card">
              <div class="stat-content">
                <div class="stat-icon" style="color: #67c23a">
                  <i class="el-icon-notebook-2" />
                </div>
                <div class="stat-info">
                  <div class="stat-value">
                    {{ stats.borrowedBooks }}
                  </div>
                  <div class="stat-title">
                    {{ userInfo.role === 1 ? '在借图书' : '我的在借' }}
                  </div>
                  <div v-if="userInfo.role === 1" class="stat-subtitle">
                    系统当前借出
                  </div>
                  <div v-else class="stat-subtitle">个人借阅中</div>
                </div>
              </div>
            </el-card>
          </el-col>
          <el-col :xs="12" :sm="6" :md="6">
            <el-card class="stat-card">
              <div class="stat-content">
                <div class="stat-icon" style="color: #e6a23c">
                  <i class="el-icon-date" />
                </div>
                <div class="stat-info">
                  <div class="stat-value">
                    {{ stats.todayBorrows }}
                  </div>
                  <div class="stat-title">
                    {{ userInfo.role === 1 ? '今日借阅' : '今日借阅' }}
                  </div>
                  <div v-if="userInfo.role === 1" class="stat-subtitle">
                    系统今日借阅
                  </div>
                  <div v-else class="stat-subtitle">个人今日借阅</div>
                </div>
              </div>
            </el-card>
          </el-col>
          <el-col :xs="12" :sm="6" :md="6">
            <el-card class="stat-card">
              <div class="stat-content">
                <div class="stat-icon" style="color: #f56c6c">
                  <i class="el-icon-warning" />
                </div>
                <div class="stat-info">
                  <div class="stat-value">
                    {{ stats.overdueBooks }}
                  </div>
                  <div class="stat-title">
                    {{ userInfo.role === 1 ? '逾期未还' : '我的逾期' }}
                  </div>
                  <div v-if="userInfo.role === 1" class="stat-subtitle">
                    系统逾期未还
                  </div>
                  <div v-else class="stat-subtitle">个人逾期未还</div>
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
            v-for="action in quickActions"
            :key="action.name"
            :xs="12"
            :sm="6"
            :md="4"
          >
            <el-card
              class="action-card"
              shadow="hover"
              :class="{ 'admin-only': action.requiresAdmin }"
              @click.native="handleAction(action)"
            >
              <div class="action-content">
                <div class="action-icon" :style="{ color: action.color }">
                  <i :class="action.icon" />
                </div>
                <div class="action-name">
                  {{ action.name }}
                </div>
                <div class="action-desc">
                  {{ action.description }}
                </div>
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

      <!-- 最近借阅记录表格部分 -->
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
            style="width: 100%"
          >
            <!-- 管理员显示借阅人用户名 -->
            <el-table-column
              v-if="userInfo.role === 1"
              prop="username"
              label="借阅人"
              width="120"
              align="center"
            >
              <template slot-scope="scope">
                <span>{{ scope.row.username || '未知用户' }}</span>
              </template>
            </el-table-column>

            <!-- 图书名称显示标题 -->
            <el-table-column
              prop="bookTitle"
              label="图书名称"
              min-width="200"
              show-overflow-tooltip
            >
              <template slot-scope="scope">
                <span class="book-title-text">{{
                  scope.row.bookTitle || '未知图书'
                }}</span>
              </template>
            </el-table-column>

            <el-table-column
              prop="borrowDate"
              label="借阅日期"
              width="120"
              align="center"
            >
              <template slot-scope="scope">
                {{ formatDate(scope.row.borrowDate) }}
              </template>
            </el-table-column>

            <el-table-column
              prop="returnDate"
              label="应还日期"
              width="120"
              align="center"
            >
              <template slot-scope="scope">
                {{ formatDate(scope.row.returnDate) }}
              </template>
            </el-table-column>

            <el-table-column
              prop="status"
              label="状态"
              width="100"
              align="center"
            >
              <template slot-scope="scope">
                <el-tag
                  :type="getStatusType(scope.row.status)"
                  size="small"
                  effect="light"
                >
                  {{ getStatusText(scope.row.status) }}
                </el-tag>
              </template>
            </el-table-column>

            <el-table-column
              label="操作"
              width="120"
              align="center"
              fixed="right"
            >
              <template slot-scope="scope">
                <div class="action-buttons">
                  <el-button
                    v-if="scope.row.status === 0 && userInfo.role !== 1"
                    type="primary"
                    size="mini"
                    @click="handleReturnBook(scope.row)"
                    plain
                  >
                    归还
                  </el-button>
                  <el-button
                    v-if="scope.row.status === 0 && userInfo.role !== 1"
                    type="success"
                    size="mini"
                    @click="handleRenewBook(scope.row)"
                    plain
                  >
                    续借
                  </el-button>
                  <span v-if="scope.row.status !== 0" class="no-action">-</span>
                </div>
              </template>
            </el-table-column>
          </el-table>

          <!-- 空状态提示 -->
          <div
            v-if="recentRecords.length === 0 && !loading"
            class="empty-state"
          >
            <i class="el-icon-notebook-2"></i>
            <p>
              {{ userInfo.role === 1 ? '暂无借阅记录' : '您还没有借阅记录' }}
            </p>
          </div>
        </el-card>
      </section>

      <!-- 系统公告（管理员可见） -->
      <section v-if="userInfo.role === 1" class="announcement-section">
        <el-card>
          <div slot="header" class="card-header">
            <span><i class="el-icon-megaphone" /> 系统公告</span>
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
} from '@/api/home';
import { logout } from '@/api/user';
import request from '@/utils/request';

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
        role: 0, // 默认普通用户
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
          path: '/my-borrowings',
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
  async mounted() {
    console.log('Home组件挂载，检查认证状态');
    await this.checkAuthAndLoadData();
    this.updateCurrentDate();
    this.setLoginTime();
  },
  methods: {
    // 检查认证并加载数据
    async checkAuthAndLoadData() {
      const token = localStorage.getItem('token');
      console.log('Home检查token:', !!token);

      if (!token) {
        console.log('未找到token，跳转到登录页');
        this.$router.push('/login');
        return;
      }

      await this.loadUserInfo();
      await this.loadHomeData();
      this.setLoginTime();
    },

    // 加载用户信息
    async loadUserInfo() {
      try {
        const userInfoStr = localStorage.getItem('userInfo');
        if (userInfoStr) {
          try {
            this.userInfo = JSON.parse(userInfoStr);
            console.log('从本地存储加载用户信息:', this.userInfo);

            // 确保角色信息正确
            if (
              this.userInfo.role === undefined ||
              this.userInfo.role === null
            ) {
              this.userInfo.role = 0; // 默认普通用户
            }
          } catch (parseError) {
            console.error('解析本地用户信息失败:', parseError);
            await this.loadUserInfoFromAPI();
          }
        } else {
          await this.loadUserInfoFromAPI();
        }
      } catch (error) {
        console.error('加载用户信息失败:', error);
        this.setDefaultUserInfo();
      }
    },

    // 从API加载用户信息
    async loadUserInfoFromAPI() {
      try {
        console.log('尝试从API获取用户信息');
        // 这里应该调用获取用户信息的API
        const userInfoStr = localStorage.getItem('userInfo');
        if (userInfoStr) {
          this.userInfo = JSON.parse(userInfoStr);
          console.log('API获取用户信息成功:', this.userInfo);
        } else {
          this.setDefaultUserInfo();
        }
      } catch (error) {
        console.error('API获取用户信息失败:', error);
        this.setDefaultUserInfo();
      }
    },

    // 设置默认用户信息
    setDefaultUserInfo() {
      console.log('设置默认用户信息');
      this.userInfo = {
        id: 'unknown',
        username: '用户',
        realName: '用户',
        phone: '',
        email: '',
        role: 0, // 默认普通用户
        status: 1,
        avatar: '',
        createTime: '',
        updateTime: '',
      };
    },

    // 主数据加载方法
    async loadHomeData() {
      try {
        this.loading = true;

        const token = localStorage.getItem('token');
        if (!token) {
          this.$router.push('/login');
          return;
        }

        // 1. 获取首页统计数据
        const statsResponse = await getHomeStats();
        if (statsResponse.code === 200) {
          const statsData = statsResponse.data;

          if (this.userInfo.role === 1) {
            // 管理员看到系统全局数据
            this.stats = {
              totalBooks: statsData.totalBooks || 0,
              borrowedBooks: statsData.borrowedBooks || 0,
              todayBorrows: statsData.todayBorrows || 0,
              overdueBooks: statsData.overdueBooks || 0,
            };
            console.log('管理员统计数据:', this.stats);
          } else {
            // 普通用户需要获取个人统计数据
            await this.loadPersonalStats(statsData);
          }
        } else {
          throw new Error(statsResponse.message || '获取统计数据失败');
        }

        // 2. 获取最近借阅记录
        const recordsResponse = await getRecentBorrowRecords({
          days: 7,// 最近7天
          limit: 5,// 最近5条
          userId: this.userInfo.role === 1 ? null : this.userInfo.id,
        });

        if (recordsResponse.code === 200) {
          // 先设置基本数据
          this.recentRecords = this.processBasicRecords(
            recordsResponse.data || [],
          );

          // 异步加载详细信息（不阻塞界面）
          this.loadRecordDetails();
        } else {
          console.warn('获取最近借阅记录失败:', recordsResponse.message);
          this.recentRecords = [];
        }
      } catch (error) {
        console.error('数据加载失败:', error);
        this.$message.error('数据加载失败: ' + error.message);

        // 设置默认数据
        this.stats = {
          totalBooks: 0,
          borrowedBooks: 0,
          todayBorrows: 0,
          overdueBooks: 0,
        };
        this.recentRecords = [];
      } finally {
        this.loading = false;
      }
    },

    // 处理基本记录数据（同步）
    processBasicRecords(records) {
      if (!records || records.length === 0) {
        return [];
      }

      return records.map((record) => {
        return {
          id: record.id,
          username: `用户${record.userId}`,
          bookTitle: `图书${record.bookId}`,
          borrowDate: record.borrowDate,
          returnDate: record.returnDate,
          actualReturnDate: record.actualReturnDate,
          status: record.status || 0,
          userId: record.userId,
          bookId: record.bookId,
        };
      });
    },

    // 异步加载详细信息
    async loadRecordDetails() {
      if (this.recentRecords.length === 0) return;

      try {
        const [usersResponse, booksResponse] = await Promise.all([
          this.getUserList(),
          this.getBookList(),
        ]);

        const userMap = new Map();
        const bookMap = new Map();

        if (usersResponse.code === 200 && Array.isArray(usersResponse.data)) {
          usersResponse.data.forEach((user) => {
            userMap.set(user.id, user.username);
          });
        }

        if (booksResponse.code === 200 && Array.isArray(booksResponse.data)) {
          booksResponse.data.forEach((book) => {
            bookMap.set(book.id, book.title);
          });
        }

        // 更新记录
        this.recentRecords = this.recentRecords.map((record) => ({
          ...record,
          username: userMap.get(record.userId) || record.username,
          bookTitle: bookMap.get(record.bookId) || record.bookTitle,
        }));
      } catch (error) {
        console.error('加载记录详情失败:', error);
      }
    },

    // 获取用户列表
    async getUserList() {
      try {
        const response = await request.get('/api/user/list');
        return response;
      } catch (error) {
        console.error('获取用户列表失败:', error);
        return { code: 500, data: [] };
      }
    },

    // 获取图书列表
    async getBookList() {
      try {
        const response = await request.get('/api/books/list');
        return response;
      } catch (error) {
        console.error('获取图书列表失败:', error);
        return { code: 500, data: [] };
      }
    },

    // 加载个人统计数据
    async loadPersonalStats(systemStats) {
      try {
        console.log('开始加载个人统计数据，用户ID:', this.userInfo.id);

        // 前端计算个人统计数据
        const personalStats = await this.calculatePersonalStats();

        this.stats = {
          totalBooks: systemStats.totalBooks || 0, // 总藏书量对所有用户可见
          borrowedBooks: personalStats.borrowedBooks,
          todayBorrows: personalStats.todayBorrows,
          overdueBooks: personalStats.overdueBooks,
        };

        console.log('普通用户个人统计数据加载完成:', this.stats);
      } catch (error) {
        console.error('获取个人统计失败:', error);
        this.stats = {
          totalBooks: systemStats.totalBooks || 0,
          borrowedBooks: 0,
          todayBorrows: 0,
          overdueBooks: 0,
        };
      }
    },

    // 前端计算个人统计数据
    async calculatePersonalStats() {
      try {
        if (!this.userInfo.id) {
          console.warn('用户ID不存在，无法计算个人统计数据');
          return {
            borrowedBooks: 0,
            todayBorrows: 0,
            overdueBooks: 0,
          };
        }

        // 获取用户所有借阅记录
        const allRecords = await this.getPersonalBorrowRecords();

        const currentDate = new Date();
        const today = currentDate.toLocaleDateString('zh-CN');

        const personalStats = {
          borrowedBooks: allRecords.filter(
            (record) => record.status === 0 && !record.actualReturnDate,
          ).length,

          todayBorrows: allRecords.filter(
            (record) =>
              new Date(record.borrowDate).toLocaleDateString('zh-CN') === today,
          ).length,

          overdueBooks: allRecords.filter(
            (record) =>
              record.status === 0 &&
              !record.actualReturnDate &&
              new Date(record.returnDate) < currentDate,
          ).length,
        };

        console.log('前端计算个人统计数据:', personalStats);
        return personalStats;
      } catch (error) {
        console.error('前端计算个人统计失败:', error);
        return {
          borrowedBooks: 0,
          todayBorrows: 0,
          overdueBooks: 0,
        };
      }
    },

    // 获取个人借阅记录
    async getPersonalBorrowRecords() {
      try {
        if (!this.userInfo.id) {
          console.warn('用户ID不存在，无法获取个人借阅记录');
          return [];
        }

        // 调用获取用户借阅记录的API
        const response = await request.get(
          `/api/borrow/userRecords/${this.userInfo.id}`,
        );
        if (response.code === 200) {
          return response.data || [];
        } else {
          console.warn('获取个人借阅记录失败:', response.message);
          return [];
        }
      } catch (error) {
        console.error('获取个人借阅记录异常:', error);
        return [];
      }
    },

    handleAction(action) {
      const token = localStorage.getItem('token');
      if (!token) {
        this.$router.push('/login');
        return;
      }

      // 检查管理员权限
      if (action.requiresAdmin && this.userInfo.role !== 1) {
        this.$message.warning('需要管理员权限才能访问此功能');
        return;
      }

      // 检查路由是否存在，如果不存在则提示
      const routes = this.$router.options.routes;
      const routeExists = routes.some((route) => route.path === action.path);

      if (!routeExists) {
        this.$message.info(`功能开发中：${action.name}`);
        return;
      }

      this.$router.push(action.path).catch((err) => {
        if (err.name !== 'NavigationDuplicated') {
          console.error('导航错误:', err);
          this.$message.info(`功能开发中：${action.name}`);
        }
      });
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
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning',
        });

        // 调用退出接口
        await logout();

        // 清除本地存储
        localStorage.removeItem('token');
        localStorage.removeItem('userInfo');

        this.$message.success('退出成功');
        this.$router.push('/login');
      } catch (error) {
        if (error !== 'cancel') {
          console.error('退出失败:', error);
          // 即使API调用失败，也清除本地存储
          localStorage.removeItem('token');
          localStorage.removeItem('userInfo');
          this.$router.push('/login');
        }
      }
    },

    goToBorrowRecords() {
      this.$router.push('/my-borrowings');
    },

    async handleReturnBook(record) {
      try {
        await this.$confirm(
          `确定要归还《${record.bookTitle || record.title}》吗？`,
          '提示',
          {
            type: 'warning',
          },
        );

        const response = await returnBook(record.id);
        if (response && response.code === 200) {
          this.$message.success('归还成功');
          // 重新加载数据以更新统计信息
          await this.loadHomeData();
        } else {
          this.$message.error(response?.message || '归还失败');
        }
      } catch (error) {
        if (error !== 'cancel') {
          this.$message.error('归还失败');
        }
      }
    },

    async handleRenewBook(record) {
      try {
        await this.$confirm(
          `确定要续借《${record.bookTitle || record.title}》吗？`,
          '提示',
          {
            type: 'warning',
          },
        );

        const response = await renewBook(record.id, 15); // 默认续借15天
        if (response && response.code === 200) {
          this.$message.success('续借成功');
          // 重新加载数据以更新统计信息
          await this.loadHomeData();
        } else {
          this.$message.error(response?.message || '续借失败');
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
        0: 'primary', // 借阅中
        1: 'success', // 已归还
        2: 'danger', // 逾期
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
