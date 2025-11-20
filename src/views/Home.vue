<template>
  <div class="library-home">
    <!-- 顶部导航栏 -->
    <el-header class="header">
      <div class="header-content">
        <h1 class="logo">智慧图书馆管理系统</h1>
        <div class="user-info">
          <span class="welcome-text">欢迎，{{ userInfo.realName || userInfo.username }}</span>
          
          <!-- 用户角色标识 -->
          <el-tag 
            v-if="userInfo.role === 1" 
            type="danger" 
            size="small"
            class="role-tag"
          >
            <i class="el-icon-s-custom"></i> 管理员
          </el-tag>
          <el-tag 
            v-else 
            type="info" 
            size="small"
            class="role-tag"
          >
            <i class="el-icon-user"></i> 普通用户
          </el-tag>
          
          <el-dropdown @command="handleUserCommand">
            <span class="el-dropdown-link">
              <el-avatar :size="32" :src="userInfo.avatar">
                <i class="el-icon-user-solid" v-if="!userInfo.avatar"></i>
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
              <el-tag 
                v-else 
                type="info" 
                effect="dark"
                class="role-badge"
              >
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
                <div class="stat-icon" style="color: #409EFF;">
                  <i class="el-icon-reading"></i>
                </div>
                <div class="stat-info">
                  <div class="stat-value">{{ stats.totalBooks }}</div>
                  <div class="stat-title">总藏书量</div>
                </div>
              </div>
            </el-card>
          </el-col>
          <el-col :xs="12" :sm="6" :md="6">
            <el-card class="stat-card">
              <div class="stat-content">
                <div class="stat-icon" style="color: #67C23A;">
                  <i class="el-icon-notebook-2"></i>
                </div>
                <div class="stat-info">
                  <div class="stat-value">{{ stats.borrowedBooks }}</div>
                  <div class="stat-title">在借图书</div>
                </div>
              </div>
            </el-card>
          </el-col>
          <el-col :xs="12" :sm="6" :md="6">
            <el-card class="stat-card">
              <div class="stat-content">
                <div class="stat-icon" style="color: #E6A23C;">
                  <i class="el-icon-date"></i>
                </div>
                <div class="stat-info">
                  <div class="stat-value">{{ stats.todayBorrows }}</div>
                  <div class="stat-title">今日借阅</div>
                </div>
              </div>
            </el-card>
          </el-col>
          <el-col :xs="12" :sm="6" :md="6">
            <el-card class="stat-card">
              <div class="stat-content">
                <div class="stat-icon" style="color: #F56C6C;">
                  <i class="el-icon-warning"></i>
                </div>
                <div class="stat-info">
                  <div class="stat-value">{{ stats.overdueBooks }}</div>
                  <div class="stat-title">逾期未还</div>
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
          <el-col :xs="12" :sm="6" :md="4" v-for="action in quickActions" :key="action.name">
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
            <span>最近借阅记录</span>
            <el-button type="primary" size="small" @click="goToBorrowRecords">查看全部</el-button>
          </div>
          <el-table :data="recentRecords" v-loading="loading" empty-text="暂无借阅记录">
            <el-table-column prop="bookTitle" label="图书名称" min-width="200"></el-table-column>
            <el-table-column prop="borrowDate" label="借阅日期" width="120"></el-table-column>
            <el-table-column prop="dueDate" label="应还日期" width="120"></el-table-column>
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
                  v-if="scope.row.status === 0" 
                  type="text" 
                  size="mini"
                  @click="handleReturnBook(scope.row)"
                >
                  归还
                </el-button>
                <el-button 
                  v-if="scope.row.status === 2" 
                  type="text" 
                  size="mini"
                  @click="handleRenewBook(scope.row)"
                >
                  续借
                </el-button>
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
            <el-button type="text" @click="handleAddAnnouncement">发布公告</el-button>
          </div>
          <div class="announcement-content">
            <p>欢迎使用智慧图书馆管理系统！当前系统运行正常。</p>
            <p>管理员可以管理图书、用户和借阅记录。</p>
          </div>
        </el-card>
      </section>
    </el-main>
  </div>
</template>

<script>
import { getUserInfo, logout } from '@/api/user'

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
        updateTime: ''
      },
      stats: {
        totalBooks: 0,
        borrowedBooks: 0,
        todayBorrows: 0,
        overdueBooks: 0
      },
      quickActions: [
        { 
          name: '图书检索', 
          icon: 'el-icon-search', 
          path: '/books/search',
          description: '查找您想要的图书',
          color: '#409EFF',
          requiresAdmin: false
        },
        { 
          name: '借阅管理', 
          icon: 'el-icon-tickets', 
          path: '/my-borrowings',
          description: '管理我的借阅记录',
          color: '#67C23A',
          requiresAdmin: false
        },
        { 
          name: '图书入库', 
          icon: 'el-icon-circle-plus', 
          path: '/books/add',
          description: '添加新图书到系统',
          color: '#E6A23C',
          requiresAdmin: true
        },
        { 
          name: '读者管理', 
          icon: 'el-icon-user', 
          path: '/readers/manage',
          description: '管理系统用户信息',
          color: '#909399',
          requiresAdmin: true
        },
        { 
          name: '报表统计', 
          icon: 'el-icon-data-analysis', 
          path: '/reports',
          description: '查看系统统计数据',
          color: '#F56C6C',
          requiresAdmin: true
        },
        { 
          name: '系统设置', 
          icon: 'el-icon-setting', 
          path: '/settings',
          description: '系统参数配置',
          color: '#9C27B0',
          requiresAdmin: true
        }
      ],
      recentRecords: [],
      loading: false,
      currentDate: '',
      loginTime: ''
    }
  },
  mounted() {
    console.log('Home组件挂载，检查认证状态')
    this.checkAuthAndLoadData()
    this.updateCurrentDate()
  },
  methods: {
    async checkAuthAndLoadData() {
      const token = localStorage.getItem('token')
      console.log('Home检查token:', !!token)
      
      if (!token) {
        console.log('未找到token，跳转到登录页')
        this.$router.push('/login')
        return
      }
      
      await this.loadUserInfo()
      this.loadHomeData()
      this.setLoginTime()
    },
    
    async loadUserInfo() {
      try {
        const userInfoStr = localStorage.getItem('userInfo')
        if (userInfoStr) {
          try {
            this.userInfo = JSON.parse(userInfoStr)
            console.log('从本地存储加载用户信息:', this.userInfo)
            
            // 确保角色信息正确
            if (this.userInfo.role === undefined || this.userInfo.role === null) {
              this.userInfo.role = 0 // 默认普通用户
            }
            
            console.log('用户角色详情:', {
              role: this.userInfo.role,
              roleText: this.userInfo.role === 1 ? '管理员' : '普通用户',
              roleType: typeof this.userInfo.role
            })
            
          } catch (parseError) {
            console.error('解析本地用户信息失败:', parseError)
            await this.loadUserInfoFromAPI()
          }
        } else {
          await this.loadUserInfoFromAPI()
        }
      } catch (error) {
        console.error('加载用户信息失败:', error)
        this.setDefaultUserInfo()
      }
    },
    
    async loadUserInfoFromAPI() {
      try {
        console.log('尝试从API获取用户信息')
        const response = await getUserInfo()
        
        if (response && response.code === 200) {
          this.userInfo = response.data
          // 确保角色信息正确
          if (this.userInfo.role === undefined || this.userInfo.role === null) {
            this.userInfo.role = 0
          }
          
          // 更新本地存储的用户信息
          localStorage.setItem('userInfo', JSON.stringify(this.userInfo))
          console.log('API获取用户信息成功:', this.userInfo)
        } else {
          console.warn('API返回异常:', response)
          this.useLocalUserInfo()
        }
      } catch (error) {
        console.error('API获取用户信息失败:', error)
        this.useLocalUserInfo()
      }
    },
    
    useLocalUserInfo() {
      const userInfoStr = localStorage.getItem('userInfo')
      if (userInfoStr) {
        try {
          this.userInfo = JSON.parse(userInfoStr)
          console.log('使用本地存储的用户信息:', this.userInfo)
        } catch (error) {
          console.error('使用本地用户信息失败:', error)
          this.setDefaultUserInfo()
        }
      } else {
        this.setDefaultUserInfo()
      }
    },
    
    setDefaultUserInfo() {
      console.log('设置默认用户信息')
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
        updateTime: ''
      }
    },
    
    async loadHomeData() {
      try {
        this.loading = true
        
        const token = localStorage.getItem('token')
        if (!token) {
          this.$router.push('/login')
          return
        }

        // 根据用户角色显示不同的统计数据
        if (this.userInfo.role === 1) {
          // 管理员看到系统全局数据
          this.stats = {
            totalBooks: 12560,
            borrowedBooks: 342,
            todayBorrows: 28,
            overdueBooks: 15
          }
        } else {
          // 普通用户只看到个人数据
          this.stats = {
            totalBooks: 12560,
            borrowedBooks: 3,
            todayBorrows: 1,
            overdueBooks: 0
          }
        }

        // 模拟最近借阅记录
        if (this.userInfo.role === 1) {
          this.recentRecords = [
            {
              id: 1,
              bookTitle: 'Vue.js实战指南',
              readerName: '张三',
              borrowDate: '2024-01-15',
              dueDate: '2024-02-15',
              status: 0
            },
            {
              id: 2,
              bookTitle: 'JavaScript高级程序设计',
              readerName: '李四',
              borrowDate: '2024-01-10',
              dueDate: '2024-02-10',
              status: 1
            }
          ]
        } else {
          this.recentRecords = [
            {
              id: 1,
              bookTitle: 'Vue.js实战指南',
              borrowDate: '2024-01-15',
              dueDate: '2024-02-15',
              status: 0
            },
            {
              id: 2,
              bookTitle: 'JavaScript高级程序设计',
              borrowDate: '2024-01-10',
              dueDate: '2024-02-10',
              status: 1
            }
          ]
        }

      } catch (error) {
        console.error('数据加载失败:', error)
        this.stats = {
          totalBooks: 0,
          borrowedBooks: 0,
          todayBorrows: 0,
          overdueBooks: 0
        }
        this.recentRecords = []
      } finally {
        this.loading = false
      }
    },

    handleAction(action) {
      const token = localStorage.getItem('token')
      if (!token) {
        this.$router.push('/login')
        return
      }
      
      // 检查管理员权限
      if (action.requiresAdmin && this.userInfo.role !== 1) {
        this.$message.warning('需要管理员权限才能访问此功能')
        return
      }
      
      // 检查路由是否存在，如果不存在则提示
      const routes = this.$router.options.routes
      const routeExists = routes.some(route => route.path === action.path)
      
      if (!routeExists) {
        this.$message.info(`功能开发中：${action.name}`)
        return
      }
      
      this.$router.push(action.path).catch(err => {
        if (err.name !== 'NavigationDuplicated') {
          console.error('导航错误:', err)
          this.$message.info(`功能开发中：${action.name}`)
        }
      })
    },

    handleUserCommand(command) {
      if (command === 'logout') {
        this.handleLogout()
      } else if (command === 'profile') {
        this.$router.push('/profile')
      }
    },

    async handleLogout() {
      try {
        await this.$confirm('确定要退出登录吗？', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
        
        // 调用退出接口
        await logout()
        
        // 清除本地存储
        localStorage.removeItem('token')
        localStorage.removeItem('userInfo')
        
        this.$message.success('退出成功')
        this.$router.push('/login')
      } catch (error) {
        if (error !== 'cancel') {
          console.error('退出失败:', error)
          // 即使API调用失败，也清除本地存储
          localStorage.removeItem('token')
          localStorage.removeItem('userInfo')
          this.$router.push('/login')
        }
      }
    },

    goToBorrowRecords() {
      this.$router.push('/my-borrowings')
    },
    
    handleReturnBook(record) {
      this.$confirm(`确定要归还《${record.bookTitle}》吗？`, '提示', {
        type: 'warning'
      }).then(() => {
        this.$message.success('归还成功')
        // 实际开发中这里应该调用API
        this.loadHomeData()
      })
    },
    
    handleRenewBook(record) {
      this.$confirm(`确定要续借《${record.bookTitle}》吗？`, '提示', {
        type: 'warning'
      }).then(() => {
        this.$message.success('续借成功')
        // 实际开发中这里应该调用API
        this.loadHomeData()
      })
    },
    
    handleAddAnnouncement() {
      this.$message.info('公告发布功能开发中')
    },

    getStatusType(status) {
      const typeMap = {
        0: 'primary',   // 借阅中
        1: 'success',   // 已归还
        2: 'danger'     // 逾期
      }
      return typeMap[status] || 'info'
    },

    getStatusText(status) {
      const textMap = {
        0: '借阅中',
        1: '已归还',
        2: '逾期'
      }
      return textMap[status] || '未知'
    },
    
    updateCurrentDate() {
      const now = new Date()
      const year = now.getFullYear()
      const month = now.getMonth() + 1
      const day = now.getDate()
      const week = ['日', '一', '二', '三', '四', '五', '六'][now.getDay()]
      this.currentDate = `${year}年${month}月${day}日 星期${week}`
    },
    
    setLoginTime() {
      const now = new Date()
      this.loginTime = now.toLocaleString('zh-CN')
    }
  }
}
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
  border-left: 4px solid #F56C6C;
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
</style>