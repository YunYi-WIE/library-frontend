<template>
  <div class="book-detail">
    <el-card>
      <div slot="header">
        <el-breadcrumb separator="/">
          <el-breadcrumb-item :to="{ path: '/' }">
            首页
          </el-breadcrumb-item>
          <el-breadcrumb-item :to="{ path: '/books' }">
            图书列表
          </el-breadcrumb-item>
          <el-breadcrumb-item v-if="book && book.id">
            {{ book.title }}
          </el-breadcrumb-item>
          <el-breadcrumb-item v-else>
            图书详情
          </el-breadcrumb-item>
        </el-breadcrumb>
      </div>

      <!-- 借阅确认对话框 -->
      <el-dialog
        title="确认借阅"
        :visible.sync="borrowConfirmVisible"
        width="500px"
        :before-close="handleCancelBorrow"
      >
        <div v-if="book" class="borrow-confirm-content">
          <el-alert
            type="info"
            title="借阅信息"
            :closable="false"
            style="margin-bottom: 20px;"
          />
          
          <div class="book-info">
            <h4>《{{ book.title }}》</h4>
            <p><strong>作者：</strong>{{ book.author || '未知' }}</p>
            <p><strong>出版社：</strong>{{ book.publisher || '未知' }}</p>
          </div>
          
          <div class="borrow-info">
            <el-alert
              type="warning"
              :title="borrowDateInfo"
              :closable="false"
              style="margin: 15px 0;"
            />
            
            <div class="date-details">
              <p><strong>借阅日期：</strong>{{ borrowStartDate }}</p>
              <p><strong>应还日期：</strong>{{ borrowEndDate }}</p>
              <p><strong>借阅时长：</strong>30天</p>
            </div>
          </div>
          
          <div class="borrow-tips">
            <el-alert
              type="success"
              title="借阅提示"
              description="请按时归还图书，逾期可能会影响您的借阅权限"
              :closable="false"
            />
          </div>
        </div>
        
        <span
          slot="footer"
          class="dialog-footer"
        >
          <el-button
            :disabled="borrowing"
            @click="handleCancelBorrow"
          >取消</el-button>
          <el-button 
            type="primary" 
            :loading="borrowing" 
            :disabled="borrowing || !book"
            @click="confirmBorrow"
          >
            {{ borrowing ? '借阅中...' : '确认借阅' }}
          </el-button>
        </span>
      </el-dialog>

      <div
        v-if="loading"
        class="loading"
      >
        <el-skeleton
          :rows="6"
          animated
        />
      </div>

      <!-- 增强条件判断 -->
      <div
        v-else-if="book && (book.id || book.bookId)"
        class="book-content"
      >
        <el-row :gutter="20">
          <el-col :span="16">
            <h1 class="book-title">
              {{ book.title || '未知标题' }}
            </h1>

            <el-descriptions
              :column="2"
              border
            >
              <el-descriptions-item label="作者">
                {{ book.author || '未知' }}
              </el-descriptions-item>
              <el-descriptions-item label="ISBN">
                {{ book.isbn || '未知' }}
              </el-descriptions-item>
              <el-descriptions-item label="出版社">
                {{ book.publisher || '未知' }}
              </el-descriptions-item>
              <el-descriptions-item label="出版日期">
                {{ formatDate(book.publishDate) }}
              </el-descriptions-item>
              <el-descriptions-item label="分类">
                {{ book.category || '未分类' }}
              </el-descriptions-item>
              <el-descriptions-item label="页数">
                {{ book.pages || '未知' }}页
              </el-descriptions-item>

              <!-- 库存相关字段 - 兼容不同字段名 -->
              <el-descriptions-item label="库存状态">
                <el-tag :type="(book.status === 1 || book.available) ? 'success' : 'danger'">
                  {{ (book.status === 1 || book.available) ? '可借阅' : '不可借阅' }}
                </el-tag>
              </el-descriptions-item>

              <el-descriptions-item label="总副本数">
                <el-tag type="info">
                  {{ totalCopies }} 本
                </el-tag>
              </el-descriptions-item>

              <el-descriptions-item label="可用副本">
                <el-tag :type="availableCopies > 0 ? 'success' : 'danger'">
                  {{ availableCopies }} 本
                </el-tag>
              </el-descriptions-item>

              <el-descriptions-item label="位置">
                <i class="el-icon-location" /> {{ book.location || '未知' }}
              </el-descriptions-item>
            </el-descriptions>

            <!-- 内容区域 -->
            <div
              v-if="book.description"
              class="description-section"
            >
              <h3>内容简介</h3>
              <p class="content-text">
                {{ book.description }}
              </p>
            </div>
          </el-col>

          <el-col :span="8">
            <div class="action-panel">
              <!-- 借阅按钮 - 显示登录状态 -->
              <el-button 
                type="primary" 
                size="large" 
                :disabled="!canBorrow || borrowing" 
                :loading="borrowing"
                style="width: 100%; margin-bottom: 10px;" 
                @click="showBorrowConfirm"
              >
                <i class="el-icon-reading" /> {{ borrowButtonText }}
              </el-button>

              <!-- 显示当前登录状态 -->
              <div
                v-if="!$store.state.user.userInfo"
                class="login-status"
              >
                <el-alert
                  type="warning"
                  :closable="false"
                >
                  当前未登录，请先<a
                    href="/login"
                    style="color: #409EFF; text-decoration: underline;"
                  >登录</a>
                </el-alert>
              </div>

              <el-button
                style="width: 100%; margin-bottom: 10px;"
                @click="$router.back()"
              >
                <i class="el-icon-arrow-left" /> 返回列表
              </el-button>

              <el-button
                type="info"
                style="width: 100%; margin-bottom: 20px;"
                @click="handleAddToFavorites"
              >
                <i class="el-icon-star-off" /> 加入收藏
              </el-button>

              <!-- 库存信息卡片 -->
              <el-card
                header="库存信息"
                style="margin-bottom: 20px;"
              >
                <div class="inventory-info">
                  <div class="info-item">
                    <span class="label">总副本数:</span>
                    <span class="value">{{ totalCopies }} 本</span>
                  </div>
                  <div class="info-item">
                    <span class="label">可用副本:</span>
                    <span 
                      class="value"
                      :class="availableCopies > 0 ? 'success' : 'error'"
                    >
                      {{ availableCopies }} 本
                    </span>
                  </div>
                  <div class="info-item">
                    <span class="label">当前状态:</span>
                    <el-tag :type="(book.status === 1 || book.available) ? 'success' : 'danger'">
                      {{ (book.status === 1 || book.available) ? '可借阅' : '不可借阅' }}
                    </el-tag>
                  </div>
                  <div class="info-item">
                    <span class="label">借阅条件:</span>
                    <span
                      class="value"
                      :class="canBorrow ? 'success' : 'error'"
                    >
                      {{ canBorrow ? '满足借阅条件' : '不满足借阅条件' }}
                    </span>
                  </div>
                </div>
              </el-card>

              <!-- 借阅统计 -->
              <el-card header="借阅统计">
                <div class="stats">
                  <div class="stat-item">
                    <span>总借阅次数:</span>
                    <strong>{{ borrowStats.totalBorrows || 0 }}</strong>
                  </div>
                  <div class="stat-item">
                    <span>当前借出:</span>
                    <strong>{{ borrowStats.currentBorrows || 0 }}</strong>
                  </div>
                  <div class="stat-item">
                    <span>借出副本:</span>
                    <strong>{{ totalCopies - availableCopies }} 本</strong>
                  </div>
                </div>
              </el-card>
            </div>
          </el-col>
        </el-row>
      </div>

      <div
        v-else
        class="not-found"
      >
        <el-result
          icon="error"
          title="图书不存在"
          sub-title="抱歉，您查找的图书不存在或已被删除"
        >
          <template #extra>
            <el-button
              type="primary"
              @click="$router.push('/books')"
            >
              返回图书列表
            </el-button>
          </template>
        </el-result>
      </div>
    </el-card>
  </div>
</template>

<script>
import { getBookDetail, borrowBook, getBorrowStats } from '@/api/books'

export default {
  name: 'BookDetail',
  data() {
    return {
      loading: true,
      book: null, // 初始化为null
      borrowStats: {
        totalBorrows: 0,
        currentBorrows: 0,
        bookId: null
      },
      borrowing: false,
      borrowConfirmVisible: false, // 控制确认对话框显示
      borrowDateInfo: '' // 借阅日期信息
    }
  },

  computed: {
    // 可用副本数量计算
    availableCopies() {
      if (!this.book) return 0
      
      // 优先使用 availableCopies，其次是 availableStock
      const copies = this.book.availableCopies || this.book.availableStock
      
      // 如果没有明确的可用副本字段，使用总库存减去借出数量
      if (copies === undefined || copies === null) {
        const total = this.book.totalCopies || this.book.stock || 0
        const borrowed = this.borrowStats.currentBorrows || 0
        return Math.max(0, total - borrowed)
      }
      
      return copies
    },
    
    // 总副本数量计算
    totalCopies() {
      if (!this.book) return 0
      return this.book.totalCopies || this.book.stock || 0
    },

    canBorrow() {
      // 多种方式获取用户信息
      const token = localStorage.getItem('token')
      const userInfoFromStorage = localStorage.getItem('userInfo')
      const userInfoFromVuex = this.$store?.state?.user?.userInfo

      let userInfo = userInfoFromVuex
      if (!userInfo && userInfoFromStorage) {
        try {
          userInfo = JSON.parse(userInfoFromStorage)
        } catch (error) {
          console.error('解析用户信息失败:', error)
        }
      }

      console.log('👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤👤 用户信息检查:', {
        token: !!token,
        userInfoFromStorage: !!userInfoFromStorage,
        userInfoFromVuex: !!userInfoFromVuex,
        finalUserInfo: userInfo
      })

      if (!token || !userInfo || !userInfo.id) {
        console.log('❌❌❌❌❌❌❌❌❌❌❌❌❌❌❌❌❌❌❌❌❌❌❌❌❌❌❌❌❌❌❌❌ 用户未登录')
        return false
      }

      // 检查图书状态
      const bookAvailable = this.book &&
        (this.book.status === 1 || this.book.available === true) &&
        this.availableCopies > 0

      console.log('📚📚📚📚📚📚📚📚📚📚📚📚📚📚📚📚📚📚📚📚📚📚📚📚📚📚📚📚📚📚📚📚 图书可借状态:', bookAvailable)
      return bookAvailable
    },
    
    borrowButtonText() {
      if (!this.book) return '加载中...'

      const userInfo = this.$store?.state?.user?.userInfo || {}
      console.log('🔘🔘🔘🔘🔘🔘🔘🔘🔘🔘🔘🔘🔘🔘🔘🔘 按钮状态 - 用户信息:', userInfo)

      if (!userInfo.id) {
        console.log('🔘🔘🔘🔘🔘🔘🔘🔘🔘🔘🔘🔘🔘🔘🔘🔘 按钮状态: 请先登录')
        return '请先登录'
      }
      if (!(this.book.status === 1 || this.book.available === true)) {
        console.log('🔘🔘🔘🔘🔘🔘🔘🔘🔘🔘🔘🔘🔘🔘🔘🔘 按钮状态: 不可借阅')
        return '不可借阅'
      }
      if (this.availableCopies <= 0) {
        console.log('🔘🔘🔘🔘🔘🔘🔘🔘🔘🔘🔘🔘🔘🔘🔘🔘 按钮状态: 库存不足')
        return '库存不足'
      }
      if (this.borrowing) {
        console.log('🔘🔘🔘🔘🔘🔘🔘🔘🔘🔘🔘🔘🔘🔘🔘🔘 按钮状态: 借阅中...')
        return '借阅中...'
      }
      console.log('🔘🔘🔘🔘🔘🔘🔘🔘🔘🔘🔘🔘🔘🔘🔘🔘 按钮状态: 立即借阅')
      return '立即借阅'
    },

    // 获取当前用户ID
    currentUserId() {
      const userInfoFromVuex = this.$store?.state?.user?.userInfo
      const userInfoFromStorage = localStorage.getItem('userInfo')
      
      let userInfo = userInfoFromVuex
      if (!userInfo && userInfoFromStorage) {
        try {
          userInfo = JSON.parse(userInfoFromStorage)
        } catch (error) {
          console.error('解析用户信息失败:', error)
        }
      }
      
      return userInfo?.id || null
    },

    // 新增借阅日期相关计算属性
    borrowStartDate() {
      return new Date().toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    },
    
    borrowEndDate() {
      const endDate = new Date()
      endDate.setDate(endDate.getDate() + 30)
      return endDate.toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    }
  },

  async mounted() {
    // 确保用户信息已加载
    await this.checkUserInfo()
    await this.loadBookDetail()
    if (this.book && this.book.id) {
      await this.loadBorrowStats()
    }
  },

  methods: {
    async checkUserInfo() {
      const token = localStorage.getItem('token')
      const userInfoStr = localStorage.getItem('userInfo')
      
      console.log('🔍🔍🔍🔍🔍🔍🔍🔍🔍🔍🔍🔍🔍🔍🔍🔍🔍🔍🔍🔍🔍🔍🔍🔍🔍🔍🔍🔍🔍🔍🔍🔍 检查用户状态:', {
        token: token ? '存在' : '不存在',
        userInfo: userInfoStr ? '存在' : '不存在'
      })
      
      // 如果Vuex中没有用户信息但localStorage中有，则恢复状态
      if (token && userInfoStr && (!this.$store?.state?.user?.userInfo)) {
        try {
          const userInfo = JSON.parse(userInfoStr)
          // 提交到Vuex
          this.$store.commit('user/SET_USER_INFO', userInfo)
          this.$store.commit('user/SET_TOKEN', token)
          console.log('✅✅ 从localStorage恢复用户信息')
        } catch (error) {
          console.error('恢复用户信息失败:', error)
        }
      }
    },

    async loadBookDetail() {
      try {
        const bookId = this.$route.params.id
        const response = await getBookDetail(bookId)
        console.log('📊📊📊📊📊📊📊📊 图书详情API响应:', response)
        if (response.code === 200) {
          // 确保数字字段有合理的默认值
          this.book = {
            ...response.data,
            availableCopies: Number(response.data.availableCopies) || 0,
            totalCopies: Number(response.data.totalCopies) || Number(response.data.stock) || 0,
            stock: Number(response.data.stock) || 0
          }
          console.log('📊📊📊📊📊📊📊📊 图书详情数据 - 可用副本:', {
            availableCopies: this.book.availableCopies,
            availableStock: this.book.availableStock,
            stock: this.book.stock,
            totalCopies: this.book.totalCopies
          })
        } else {
          this.book = null
          this.$message.error(response.message || '获取图书详情失败')
        }
      } catch (error) {
        console.error('加载图书详情失败:', error)
        this.book = null
        this.$message.error('加载图书详情失败')
      } finally {
        this.loading = false
      }
    },

    async loadBorrowStats() {
      try {
        const bookId = this.book.id || this.book.bookId
        const response = await getBorrowStats(bookId)
        if (response.code === 200) {
          this.borrowStats = response.data
        }
      } catch (error) {
        console.error('加载借阅统计失败:', error)
      }
    },

    // 显示借阅确认对话框
    showBorrowConfirm() {
      if (!this.canBorrow) return
      
      // 设置借阅日期信息
      this.borrowDateInfo = `本书借阅期限为30天，请于${this.borrowEndDate}前归还`
      
      // 显示确认对话框
      this.borrowConfirmVisible = true
    },
    
    // 取消借阅
    handleCancelBorrow() {
      this.borrowConfirmVisible = false
      this.borrowing = false
    },
    
    // 确认借阅
    async confirmBorrow() {
      if (!this.canBorrow) {
        this.borrowConfirmVisible = false
        return
      }

      // 获取用户ID
      const userId = this.currentUserId
      if (!userId) {
        this.$message.error('用户信息获取失败，请重新登录')
        this.borrowConfirmVisible = false
        return
      }

      this.borrowing = true
      try {
        // 确保参数格式正确
        const borrowData = {
          userId: userId,
          bookId: this.book.id || this.book.bookId,
          borrowDate: new Date().toISOString(),
          expectedReturnDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() // 30天后
        }
        
        console.log('📖📖📖📖📖📖📖📖📖📖📖📖📖📖📖📖 借阅请求参数:', borrowData)
        const response = await borrowBook(borrowData)
        
        if (response.code === 200) {
          this.$message.success('借阅成功！请在30天内归还图书')
          this.borrowConfirmVisible = false
          await this.loadBookDetail()
          await this.loadBorrowStats()
        } else {
          this.$message.error(response.message || '借阅失败')
        }
      } catch (error) {
        console.error('借阅失败:', error)
        this.$message.error('借阅失败: ' + (error.message || '系统异常'))
      } finally {
        this.borrowing = false
      }
    },

    // 原有的handleBorrow方法可以保留作为备用
    async handleBorrow() {
      // 直接调用显示确认对话框
      this.showBorrowConfirm()
    },

    handleAddToFavorites() {
      // 实现收藏功能
      this.$message.info('收藏功能开发中')
    },

    formatDate(date) {
      if (!date) return '未知'
      return new Date(date).toLocaleDateString()
    }
  }
}
</script>

<style scoped>
.book-detail {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.login-status {
  margin-bottom: 15px;
}

.loading {
  padding: 40px 0;
  text-align: center;
}

.book-title {
  color: #303133;
  margin-bottom: 20px;
  font-size: 24px;
  font-weight: bold;
  border-bottom: 2px solid #409EFF;
  padding-bottom: 10px;
}

.description-section {
  margin: 20px 0;
  padding: 20px;
  background: #f5f7fa;
  border-radius: 4px;
  border-left: 4px solid #409EFF;
}

.description-section h3 {
  margin-bottom: 15px;
  color: #303133;
  font-size: 18px;
}

.content-text {
  line-height: 1.6;
  color: #606266;
  text-align: justify;
}

.inventory-info .info-item {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
  padding: 5px 0;
  border-bottom: 1px solid #f0f0f0;
}

.inventory-info .info-item:last-child {
  border-bottom: none;
  margin-bottom: 0;
}

.inventory-info .label {
  color: #666;
  font-weight: 500;
}

.inventory-info .value.success {
  color: #67C23A;
  font-weight: bold;
}

.inventory-info .value.error {
  color: #F56C6C;
  font-weight: bold;
}

.stats .stat-item {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
  padding: 4px 0;
}

.stats .stat-item:last-child {
  margin-bottom: 0;
}

.not-found {
  padding: 60px 0;
  text-align: center;
}

/* 新增借阅确认对话框样式 */
.borrow-confirm-content {
  line-height: 1.6;
}

.book-info {
  background: #f8f9fa;
  padding: 15px;
  border-radius: 4px;
  margin-bottom: 15px;
}

.book-info h4 {
  margin: 0 0 10px 0;
  color: #303133;
  font-size: 16px;
}

.book-info p {
  margin: 5px 0;
  color: #606266;
}

.date-details {
  background: #f0f9ff;
  padding: 12px;
  border-radius: 4px;
  border-left: 4px solid #409EFF;
}

.date-details p {
  margin: 8px 0;
  font-size: 14px;
}

.borrow-tips {
  margin-top: 15px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>