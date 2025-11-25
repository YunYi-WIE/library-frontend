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
              label="借阅人"
              width="120"
            >
              <template slot-scope="scope">
                {{ getReaderName(scope.row) }}
              </template>
            </el-table-column>

            <!-- 图书名称 -->
            <el-table-column label="图书名称" min-width="200">
              <template slot-scope="scope">
                <span class="book-title-text">
                  {{ getBookTitle(scope.row) }}
                </span>
              </template>
            </el-table-column>

            <el-table-column label="借阅日期" width="120">
              <template slot-scope="scope">
                {{ formatDate(scope.row.borrowDate) }}
              </template>
            </el-table-column>
            <el-table-column label="应还日期" width="120">
              <template slot-scope="scope">
                {{ formatDate(scope.row.returnDate) }}
              </template>
            </el-table-column>
            <el-table-column label="状态" width="100">
              <template slot-scope="scope">
                <el-tag :type="getStatusType(scope.row.status)" size="small">
                  {{ getStatusText(scope.row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="120">
              <template slot-scope="scope">
                <div class="action-buttons">
                  <el-button
                    v-if="scope.row.status === 0"
                    type="text"
                    size="mini"
                    @click="handleReturnBook(scope.row)"
                    :disabled="!canOperateRecord(scope.row)"
                  >
                    归还
                  </el-button>
                  <el-button
                    v-if="scope.row.status === 0"
                    type="text"
                    size="mini"
                    @click="handleRenewBook(scope.row)"
                    :disabled="!canOperateRecord(scope.row)"
                  >
                    续借
                  </el-button>
                  <span v-if="scope.row.status !== 0" class="no-action">
                    无操作
                  </span>
                </div>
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
  returnBook,
  renewBook,
  getUserOverdueCount,
} from '@/api/home';
import { getBorrowRecordsPage } from '@/api/borrow';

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

        await this.loadRecentRecords(); // 使用统一的最近借阅记录加载方法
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

        await this.calculatePersonalStats();
      } catch (error) {
        console.error('加载个人统计失败:', error);
        this.setDefaultStats();
      }
    },

    // 计算个人统计数据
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

        const response = await getBorrowRecordsPage({
          page: 1,
          size: 1000,
          userId: this.userInfo.id,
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

    // 加载最近借阅记录 - 使用与借阅管理相同的API
    async loadRecentRecords() {
      try {
        console.log(
          '开始加载最近借阅记录，用户角色:',
          this.userInfo.role === 1 ? '管理员' : '普通用户',
        );

        const params = {
          page: 1,
          size: 10, // 获取最近10条记录
          sortField: 'borrowDate',
          sortOrder: 'desc', // 按借阅日期倒序排列
        };

        // 权限控制：普通用户只显示自己的记录，管理员显示所有记录
        if (
          !this.isAdmin &&
          this.userInfo.id &&
          this.userInfo.id !== 'unknown'
        ) {
          params.userId = this.userInfo.id;
          console.log('普通用户模式，查询用户ID:', this.userInfo.id);
        } else {
          console.log('管理员模式，查询所有数据');
        }

        const response = await getBorrowRecordsPage(params);
        if (response.code === 200) {
          // 获取最近10条记录
          this.recentRecords = response.data.records?.slice(0, 10) || [];
          console.log(
            '最近借阅记录加载成功，数量:',
            this.recentRecords.length,
            '条',
          );

          // 调试信息
          if (this.recentRecords.length > 0) {
            console.log('第一条记录详情:', this.recentRecords[0]);
          }
        } else {
          console.error('获取最近借阅记录失败:', response.message);
          this.recentRecords = [];
          this.$message.error('获取最近借阅记录失败');
        }
      } catch (error) {
        console.error('加载最近借阅记录失败:', error);
        this.recentRecords = [];
        this.$message.error('加载最近借阅记录失败');
      }
    },

    // 获取图书名称
    getBookTitle(record) {
      // 优先从book对象中获取图书名称
      if (record.book && record.book.title) {
        return record.book.title;
      }
      if (record.book && record.book.bookName) {
        return record.book.bookName;
      }
      // 备用方案：直接字段
      if (record.bookTitle) return record.bookTitle;
      if (record.title) return record.title;
      if (record.bookName) return record.bookName;

      console.warn('无法获取图书名称，记录详情:', record);
      return '未知图书';
    },

    // 获取读者姓名
    getReaderName(record) {
      // 优先从直接字段获取
      if (record.userName) {
        return record.userName;
      }
      if (record.readerName) {
        return record.readerName;
      }
      if (record.username) {
        return record.username;
      }
      if (record.realName) {
        return record.realName;
      }

      // 其次从user对象中获取
      if (record.user && record.user.realName) {
        return record.user.realName;
      }
      if (record.user && record.user.username) {
        return record.user.username;
      }

      console.warn('无法获取读者姓名，记录详情:', record);
      return '未知用户';
    },

    setDefaultStats() {
      this.stats = {
        totalBooks: 0,
        borrowedBooks: 0,
        todayBorrows: 0,
        overdueBooks: 0,
      };
    },

    // 检查操作权限
    canOperateRecord(record) {
      if (this.isAdmin) return true; // 管理员可以操作所有记录
      // 检查用户ID是否匹配
      if (record.userId) return record.userId === this.userInfo.id;
      if (record.user && record.user.id)
        return record.user.id === this.userInfo.id;
      return false;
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
        // 确认对话框
        await this.$confirm('确定要退出登录吗？', '提示', {
          type: 'warning',
        });

        console.log('开始执行前端退出登录');

        // 1. 清除本地存储
        const authItems = ['token', 'userInfo', 'user', 'vuex'];
        authItems.forEach((item) => {
          localStorage.removeItem(item);
          sessionStorage.removeItem(item);
        });

        // 2. 清除Vuex状态（如果存在）
        if (this.$store) {
          const mutations = ['user/CLEAR_USER_INFO', 'CLEAR_USER_INFO'];
          for (const mutation of mutations) {
            if (this.$store._mutations[mutation]) {
              this.$store.commit(mutation);
              break;
            }
          }
        }

        // 3. 显示成功消息
        this.$message.success('退出成功');

        // 4. 跳转到登录页
        setTimeout(() => {
          this.$router.replace('/login').catch(() => {
            window.location.href = '/login';
          });
        }, 300);
      } catch (error) {
        // 用户点击取消，不做任何操作
        if (error === 'cancel') {
          return;
        }

        // 其他错误，执行强制退出
        console.error('退出登录错误:', error);
        localStorage.clear();
        window.location.href = '/login';
      }
    },

    goToBorrowRecords() {
      this.$router.push('/borrow-management');
    },

    async handleReturnBook(record) {
      try {
        // 权限检查：普通用户只能操作自己的记录
        if (!this.canOperateRecord(record)) {
          this.$message.warning('您只能操作自己的借阅记录');
          return;
        }

        await this.$confirm(
          `确定要归还《${this.getBookTitle(record)}》吗？`,
          '提示',
          {
            type: 'warning',
          },
        );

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
        // 权限检查：普通用户只能操作自己的记录
        if (!this.canOperateRecord(record)) {
          this.$message.warning('您只能操作自己的借阅记录');
          return;
        }

        await this.$confirm(
          `确定要续借《${this.getBookTitle(record)}》吗？`,
          '提示',
          {
            type: 'warning',
          },
        );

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
