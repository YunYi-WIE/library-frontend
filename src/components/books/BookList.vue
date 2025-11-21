<template>
  <div class="book-list-container">
    <el-card>
      <!-- 搜索区域 -->
      <div
        slot="header"
        class="search-header"
      >
        <span>图书列表</span>
        <div class="header-actions">
          <el-button 
            v-if="hasAdminPermission" 
            type="primary" 
            icon="el-icon-plus"
            @click="handleAddBook"
          >
            添加图书
          </el-button>
          <el-button 
            type="success" 
            icon="el-icon-refresh" 
            :loading="loading"
            @click="refreshBooks"
          >
            刷新
          </el-button>
        </div>
      </div>

      <!-- 搜索表单 -->
      <el-form
        ref="searchForm"
        :model="searchForm"
        inline
        class="search-form"
      >
        <el-form-item
          label="关键词"
          prop="keyword"
        >
          <el-input
            v-model="searchForm.keyword"
            placeholder="请输入书名、作者、ISBN或出版社"
            clearable
            style="width: 200px"
            @keyup.enter.native="handleSearch"
          />
        </el-form-item>
        
        <el-form-item
          label="分类"
          prop="categoryId"
        >
          <el-select
            v-model="searchForm.categoryId"
            placeholder="请选择分类"
            clearable
            style="width: 150px"
          >
            <el-option
              label="全部"
              value=""
            />
            <el-option
              v-for="category in categories"
              :key="category.id"
              :label="category.name"
              :value="category.id"
            />
          </el-select>
        </el-form-item>
        
        <el-form-item
          label="状态"
          prop="status"
        >
          <el-select
            v-model="searchForm.status"
            placeholder="请选择状态"
            clearable
            style="width: 120px"
          >
            <el-option
              label="全部"
              value=""
            />
            <el-option
              label="可借阅"
              :value="1"
            />
            <el-option
              label="不可借阅"
              :value="0"
            />
          </el-select>
        </el-form-item>
        
        <el-form-item>
          <el-button 
            type="primary" 
            icon="el-icon-search" 
            :loading="loading"
            @click="handleSearch"
          >
            搜索
          </el-button>
          <el-button 
            :disabled="loading"
            @click="handleReset"
          >
            重置
          </el-button>
        </el-form-item>
      </el-form>

      <!-- 图书列表 -->
      <div class="book-list-content">
        <el-table
          v-loading="loading"
          :data="bookList"
          border
          stripe
          empty-text="暂无数据"
          class="book-table"
        >
          <!-- 封面列 -->
          <el-table-column
            label="封面"
            width="80"
            align="center"
          >
            <template slot-scope="scope">
              <el-image
                :src="scope.row.cover"
                :alt="scope.row.title"
                style="width: 50px; height: 70px"
                fit="cover"
                class="book-cover"
              >
                <div
                  slot="error"
                  class="image-slot"
                >
                  <i class="el-icon-picture-outline" />
                </div>
              </el-image>
            </template>
          </el-table-column>

          <!-- 图书信息列 -->
          <el-table-column
            label="图书信息"
            min-width="250"
          >
            <template slot-scope="scope">
              <div class="book-info">
                <div class="book-title">
                  {{ scope.row.title }}
                </div>
                <div class="book-meta">
                  <span class="author">作者：{{ scope.row.author }}</span>
                  <span class="isbn">ISBN：{{ scope.row.isbn }}</span>
                </div>
              </div>
            </template>
          </el-table-column>

          <!-- 分类列 -->
          <el-table-column
            prop="categoryName"
            label="分类"
            width="120"
          />

          <!-- 出版社列 -->
          <el-table-column
            prop="publisher"
            label="出版社"
            width="150"
            show-overflow-tooltip
          />

          <!-- 出版日期列 -->
          <el-table-column
            label="出版日期"
            width="120"
          >
            <template slot-scope="scope">
              {{ formatDate(scope.row.publishDate) }}
            </template>
          </el-table-column>

          <!-- 价格列 -->
          <el-table-column
            label="价格"
            width="100"
            align="right"
          >
            <template slot-scope="scope">
              ¥{{ (scope.row.price || 0).toFixed(2) }}
            </template>
          </el-table-column>

          <!-- 库存列 -->
          <el-table-column
            label="库存"
            width="80"
            align="center"
          >
            <template slot-scope="scope">
              <span :class="getStockClass(scope.row.stock)">
                {{ scope.row.stock }}
              </span>
            </template>
          </el-table-column>

          <!-- 状态列 -->
          <el-table-column
            label="状态"
            width="100"
            align="center"
          >
            <template slot-scope="scope">
              <el-tag
                :type="getStatusType(scope.row.status)"
                size="small"
              >
                {{ getStatusText(scope.row.status) }}
              </el-tag>
            </template>
          </el-table-column>

          <!-- 操作列 -->
          <el-table-column
            label="操作"
            width="200"
            fixed="right"
            align="center"
          >
            <template slot-scope="scope">
              <el-button
                type="primary"
                size="mini"
                icon="el-icon-view"
                @click="handleViewDetail(scope.row)"
              >
                详情
              </el-button>
              
              <el-button
                type="success"
                size="mini"
                icon="el-icon-reading"
                :disabled="!canBorrow(scope.row)"
                @click="handleBorrow(scope.row)"
              >
                借阅
              </el-button>
              
              <el-button
                v-if="hasAdminPermission"
                type="warning"
                size="mini"
                icon="el-icon-edit"
                @click="handleEdit(scope.row)"
              >
                编辑
              </el-button>
              
              <el-button
                v-if="hasAdminPermission"
                type="danger"
                size="mini"
                icon="el-icon-delete"
                @click="handleDelete(scope.row)"
              >
                删除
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
            :total="pagination.total"
            background
            @size-change="handleSizeChange"
            @current-change="handlePageChange"
          />
        </div>
      </div>
    </el-card>
  </div>
</template>

<script>
import request from '@/utils/request'

export default {
  name: 'BookList',
  data() {
    return {
      loading: false,
      bookList: [],
      categories: [],
      searchForm: {
        keyword: '',
        categoryId: '',
        status: ''
      },
      pagination: {
        currentPage: 1,
        pageSize: 10,
        total: 0
      }
    }
  },
  computed: {
    hasAdminPermission() {
      const roles = this.$store?.getters?.roles
      return roles && Array.isArray(roles) && roles.includes('admin')
    }
  },
  async mounted() {
    await this.loadCategories()
    await this.fetchBooks()
  },
  methods: {
    // 加载分类数据
    async loadCategories() {
      try {
        const res = await request.get('/category/list')
        if (res.code === 200) {
          this.categories = res.data || []
        } else {
          console.error('获取分类失败:', res.message)
          this.useFallbackCategories()
        }
      } catch (error) {
        console.error('加载分类数据失败:', error)
        this.useFallbackCategories()
      }
    },

    // 备用分类数据
    useFallbackCategories() {
      this.categories = [
        { id: 1, name: '计算机' },
        { id: 2, name: '文学' },
        { id: 3, name: '历史' },
        { id: 4, name: '前端开发' },
        { id: 5, name: '后端开发' },
        { id: 6, name: '移动开发' }
      ]
    },

    // 获取图书列表
    async fetchBooks() {
      try {
        this.loading = true
        
        const params = {
          page: this.pagination.currentPage,
          size: this.pagination.pageSize
        }
        
        // 添加搜索条件
        if (this.searchForm.keyword) {
          params.keyword = this.searchForm.keyword
        }
        if (this.searchForm.categoryId) {
          params.categoryId = this.searchForm.categoryId
        }
        if (this.searchForm.status !== '') {
          params.status = this.searchForm.status
        }
        
        console.log('请求参数:', params)
        
        const res = await request.get('/api/books/page', { params })
        
        if (res.code === 200) {
          const pageData = res.data
          if (pageData && pageData.records) {
            this.bookList = pageData.records
            this.pagination.total = pageData.total || 0
          } else if (Array.isArray(res.data)) {
            this.bookList = res.data
            this.pagination.total = this.bookList.length
          } else {
            this.bookList = []
            this.pagination.total = 0
          }
          
          if (this.bookList.length === 0) {
            this.$message.info('没有找到符合条件的图书')
          }
        } else {
          this.$message.error(res.message || '获取图书列表失败')
          this.bookList = []
          this.pagination.total = 0
        }
      } catch (error) {
        console.error('获取图书列表失败:', error)
        this.$message.error('获取图书列表失败，请检查网络连接')
        this.bookList = []
        this.pagination.total = 0
      } finally {
        this.loading = false
      }
    },

    // 搜索图书
    handleSearch() {
      this.pagination.currentPage = 1
      this.fetchBooks()
    },

    // 重置搜索条件
    handleReset() {
      this.searchForm = {
        keyword: '',
        categoryId: '',
        status: ''
      }
      this.pagination.currentPage = 1
      this.fetchBooks()
    },

    // 刷新数据
    refreshBooks() {
      this.fetchBooks()
    },

    // 分页处理
    handlePageChange(page) {
      this.pagination.currentPage = page
      this.fetchBooks()
    },

    // 每页数量改变
    handleSizeChange(size) {
      this.pagination.pageSize = size
      this.pagination.currentPage = 1
      this.fetchBooks()
    },

    // 查看详情
    handleViewDetail(book) {
      this.$router.push(`/books/${book.id}`)
    },

    // 借阅图书
    async handleBorrow(book) {
      try {
        await this.$confirm(`确定要借阅《${book.title}》吗？`, '提示', {
          type: 'warning'
        })

        const res = await request.post(`/api/books/borrow/${book.id}`)
        
        if (res.code === 200) {
          this.$message.success('借阅成功！')
          this.fetchBooks() // 刷新列表
        } else {
          this.$message.error(res.message || '借阅失败')
        }
      } catch (error) {
        if (error !== 'cancel') {
          this.$message.error('借阅失败')
        }
      }
    },

    // 编辑图书
    handleEdit(book) {
      this.$router.push(`/books/edit/${book.id}`)
    },

    // 添加图书
    handleAddBook() {
      this.$router.push('/books/add')
    },

    // 删除图书
    async handleDelete(book) {
      try {
        await this.$confirm(`确定要删除《${book.title}》吗？此操作不可恢复。`, '确认删除', {
          type: 'warning',
          confirmButtonText: '确定删除',
          cancelButtonText: '取消'
        })

        const res = await request.delete(`/api/books/${book.id}`)
        
        if (res.code === 200) {
          this.$message.success('删除成功')
          this.fetchBooks() // 刷新列表
        } else {
          this.$message.error(res.message || '删除失败')
        }
      } catch (error) {
        if (error !== 'cancel') {
          this.$message.error('删除失败')
        }
      }
    },

    // 判断是否可以借阅
    canBorrow(book) {
      return book.status === 1 && book.stock > 0
    },

    // 格式化日期
    formatDate(date) {
      if (!date) return ''
      try {
        return new Date(date).toLocaleDateString('zh-CN')
      } catch (error) {
        return date
      }
    },

    // 获取库存样式类
    getStockClass(stock) {
      if (stock === 0) {
        return 'stock-zero'
      } else if (stock < 5) {
        return 'stock-low'
      } else {
        return 'stock-normal'
      }
    },

    // 获取状态类型
    getStatusType(status) {
      return status === 1 ? 'success' : 'danger'
    },

    // 获取状态文本
    getStatusText(status) {
      return status === 1 ? '可借阅' : '不可借阅'
    }
  }
}
</script>

<style scoped>
.book-list-container {
  padding: 20px;
}

.search-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.search-form {
  margin-bottom: 20px;
}

.book-list-content {
  margin-top: 20px;
}

.book-table {
  width: 100%;
  margin-bottom: 20px;
}

.book-cover {
  border-radius: 4px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.image-slot {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  height: 100%;
  background: #f5f7fa;
  color: #909399;
  border-radius: 4px;
}

.book-info {
  line-height: 1.4;
}

.book-title {
  font-weight: bold;
  font-size: 14px;
  margin-bottom: 4px;
  color: #303133;
}

.book-meta {
  font-size: 12px;
  color: #909399;
}

.book-meta span {
  display: block;
  margin-bottom: 2px;
}

.stock-zero {
  color: #f56c6c;
  font-weight: bold;
}

.stock-low {
  color: #e6a23c;
  font-weight: bold;
}

.stock-normal {
  color: #67c23a;
}

.pagination-container {
  margin-top: 20px;
  text-align: right;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .book-list-container {
    padding: 10px;
  }
  
  .search-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  
  .search-form {
    flex-direction: column;
  }
  
  .search-form .el-form-item {
    margin-bottom: 10px;
  }
  
  .book-table {
    font-size: 12px;
  }
}
</style>