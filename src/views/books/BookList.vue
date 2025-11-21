<template>
  <div class="book-list-container">
    <!-- 搜索区域 -->
    <el-card class="search-card">
      <el-form
        :model="searchForm"
        inline
      >
        <el-form-item label="关键词">
          <el-input
            v-model="searchForm.keyword"
            placeholder="请输入书名、作者或ISBN"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="分类">
          <el-select
            v-model="searchForm.category"
            placeholder="请选择分类"
            clearable
          >
            <el-option
              label="全部"
              value=""
            />
            <el-option 
              v-for="category in categoryList" 
              :key="category.id"
              :label="category.name" 
              :value="category.name" 
            />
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
          <el-button
            icon="el-icon-refresh"
            @click="handleReset"
          >
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 图书列表 -->
    <el-card class="book-list-card">
      <div
        slot="header"
        class="clearfix"
      >
        <span>图书列表</span>
        <el-button
          v-if="hasAdminPermission"
          type="primary"
          icon="el-icon-plus"
          style="float: right"
          @click="$router.push('/books/add')"
        >
          添加图书
        </el-button>
      </div>

      <el-table
        v-loading="loading"
        :data="books"
        border
        style="width: 100%"
      >
        <el-table-column
          prop="id"
          label="ID"
          width="60"
        />
        <el-table-column
          prop="title"
          label="书名"
          min-width="200"
        />
        <el-table-column
          prop="author"
          label="作者"
          width="120"
        />
        <el-table-column
          prop="category"
          label="分类"
          width="120"
        />
        <el-table-column
          prop="publisher"
          label="出版社"
          width="150"
        />
        <el-table-column
          prop="price"
          label="价格"
          width="100"
        >
          <template #default="scope">
            ¥{{ scope.row.price?.toFixed(2) || '0.00' }}
          </template>
        </el-table-column>
        <el-table-column
          prop="stock"
          label="库存"
          width="100"
        />
        <el-table-column
          prop="status"
          label="状态"
          width="100"
        >
          <template #default="scope">
            <el-tag :type="scope.row.status === 1 ? 'success' : 'danger'">
              {{ scope.row.status === 1 ? '可借阅' : '不可借阅' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column
          label="操作"
          width="200"
          fixed="right"
        >
          <template #default="scope">
            <el-button
              type="primary"
              size="mini"
              @click="$router.push(`/books/${scope.row.id}`)"
            >
              详情
              <!-- 编辑和删除按钮 - 仅管理员可见 -->
              <el-button
                v-if="hasAdminPermission"
                type="warning"
                size="mini"
                @click="$router.push(`/books/edit/${scope.row.id}`)"
              >
                编辑
              </el-button>
              <el-button
                v-if="hasAdminPermission"
                type="danger"
                size="mini"
                @click="handleDelete(scope.row)"
              >
                删除
              </el-button>
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <el-pagination
        style="margin-top: 20px; text-align: right;"
        :current-page="pagination.page"
        :page-sizes="[10, 20, 50, 100]"
        :page-size="pagination.limit"
        layout="total, sizes, prev, pager, next, jumper"
        :total="pagination.total"
        @size-change="handleSizeChange"
        @current-change="handlePageChange"
      />
    </el-card>
  </div>
</template>

<script>
import request from '@/utils/request'

export default {
  name: 'BookList',
  data() {
    return {
      books: [],
      categoryList: [],
      loading: false,
      searchForm: {
        keyword: '',
        category: ''
      },
      pagination: {
        page: 1,
        limit: 10,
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
    // 加载分类数据 - 使用正确的路径
    async loadCategories() {
      try {
        const res = await request.get('/category/list')  // 添加 /api 前缀
        if (res.code === 200) {
          this.categoryList = res.data || []
        } else {
          console.error('获取分类失败:', res.message)
          this.categoryList = []
        }
      } catch (error) {
        console.error('加载分类数据失败:', error)
        this.categoryList = []
        this.$message.error('加载分类数据失败')
      }
    },

    // 获取图书列表 - 使用正确的路径
    async fetchBooks() {
      try {
        this.loading = true
        const params = {
          page: this.pagination.page,
          size: this.pagination.limit
        }
        
        // 添加搜索条件
        if (this.searchForm.keyword) {
          params.keyword = this.searchForm.keyword
        }
        if (this.searchForm.category) {
          params.category = this.searchForm.category
        }
        
        console.log('请求参数:', params)
        
        // 使用正确的API路径 - 移除重复的 /api
        const res = await request.get('/api/books/page', { params })  // 正确的路径
        
        if (res.code === 200) {
          // 根据后端返回的数据结构调整
          const pageData = res.data
          if (pageData && pageData.records) {
            this.books = pageData.records
            this.pagination.total = pageData.total || 0
          } else if (Array.isArray(res.data)) {
            // 如果返回的是数组，直接使用
            this.books = res.data
            this.pagination.total = this.books.length
          } else {
            this.books = []
            this.pagination.total = 0
          }
        } else {
          this.$message.error(res.message || '获取图书列表失败')
          this.books = []
          this.pagination.total = 0
        }
      } catch (error) {
        console.error('获取图书列表失败:', error)
        this.$message.error('获取图书列表失败，请检查网络连接')
        this.books = []
        this.pagination.total = 0
      } finally {
        this.loading = false
      }
    },
    
    // 搜索图书
    handleSearch() {
      this.pagination.page = 1
      this.fetchBooks()
    },
    
    // 重置搜索
    handleReset() {
      this.searchForm = {
        keyword: '',
        category: ''
      }
      this.pagination.page = 1
      this.fetchBooks()
    },
    
    // 分页处理
    handlePageChange(page) {
      this.pagination.page = page
      this.fetchBooks()
    },
    
    // 每页数量改变
    handleSizeChange(size) {
      this.pagination.limit = size
      this.pagination.page = 1
      this.fetchBooks()
    },
    
    // 删除图书 - 使用正确的路径
    async handleDelete(book) {
      try {
        await this.$confirm(`确定要删除《${book.title}》吗？`, '提示', {
          type: 'warning'
        })
        
        // 调用删除API - 使用正确的路径
        const res = await request.delete(`/api/books/${book.id}`)  // 正确的路径
        
        if (res.code === 200) {
          this.$message.success('删除成功')
          this.fetchBooks()
        } else {
          this.$message.error(res.message || '删除失败')
        }
      } catch (error) {
        if (error !== 'cancel') {
          this.$message.error('删除失败')
        }
      }
    }
  }
}
</script>

<style scoped>
.book-list-container {
  padding: 20px;
}

.search-card {
  margin-bottom: 20px;
}

.book-list-card {
  margin-bottom: 20px;
}
</style>