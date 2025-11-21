<template>
  <div class="my-borrow">
    <el-card>
      <div slot="header">
        <span>我的借阅记录</span>
        <el-button 
          type="primary" 
          size="small" 
          style="float: right;"
          :loading="loading"
          @click="refreshData"
        >
          <i class="el-icon-refresh" /> 刷新
        </el-button>
      </div>

      <el-table
        v-loading="loading"
        :data="borrowRecords"
        style="width: 100%"
      >
        <el-table-column
          prop="bookTitle"
          label="图书名称"
          min-width="200"
        >
          <template slot-scope="scope">
            <router-link
              :to="`/books/${scope.row.bookId}`"
              class="book-link"
            >
              {{ scope.row.bookTitle }}
            </router-link>
          </template>
        </el-table-column>
        <el-table-column
          prop="author"
          label="作者"
          width="120"
        />
        <el-table-column
          prop="borrowDate"
          label="借阅日期"
          width="120"
        >
          <template slot-scope="scope">
            {{ formatDate(scope.row.borrowDate) }}
          </template>
        </el-table-column>
        <el-table-column
          prop="returnDate"
          label="应还日期"
          width="120"
        >
          <template slot-scope="scope">
            {{ formatDate(scope.row.returnDate) }}
          </template>
        </el-table-column>
        <el-table-column
          prop="actualReturnDate"
          label="实际归还"
          width="120"
        >
          <template slot-scope="scope">
            {{ scope.row.actualReturnDate ? formatDate(scope.row.actualReturnDate) : '未归还' }}
          </template>
        </el-table-column>
        <el-table-column
          prop="status"
          label="状态"
          width="100"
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
        <el-table-column
          prop="fine"
          label="罚款"
          width="100"
        >
          <template slot-scope="scope">
            {{ scope.row.fine > 0 ? `¥${scope.row.fine}` : '无' }}
          </template>
        </el-table-column>
        <el-table-column
          label="操作"
          width="200"
        >
          <template slot-scope="scope">
            <el-button 
              v-if="scope.row.status === 0" 
              type="primary" 
              size="mini"
              @click="handleReturn(scope.row)"
            >
              归还
            </el-button>
            <el-button 
              v-if="scope.row.status === 0 && scope.row.renewCount < 2" 
              type="success" 
              size="mini"
              @click="handleRenew(scope.row)"
            >
              续借
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-container">
        <el-pagination
          :current-page="pagination.current"
          :page-sizes="[10, 20, 50]"
          :page-size="pagination.size"
          layout="total, sizes, prev, pager, next, jumper"
          :total="pagination.total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>
  </div>
</template>

<script>
import { getMyBorrowRecords, returnBook, renewBook } from '@/api/borrow'

export default {
  name: 'MyBorrow',
  data() {
    return {
      loading: false,
      borrowRecords: [],
      pagination: {
        current: 1,
        size: 10,
        total: 0
      }
    }
  },
  
  async mounted() {
    await this.loadBorrowRecords()
  },
  
  methods: {
    async loadBorrowRecords() {
      try {
        this.loading = true
        const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}')
        
        const params = {
          page: this.pagination.current,
          size: this.pagination.size,
          userId: userInfo.id
        }
        
        const response = await getMyBorrowRecords(params)
        
        if (response.data && response.data.code === 200) {
          this.borrowRecords = response.data.data.records || []
          this.pagination.total = response.data.data.total || 0
        }
      } catch (error) {
        console.error('加载借阅记录失败:', error)
        this.$message.error('加载借阅记录失败')
      } finally {
        this.loading = false
      }
    },
    
    async handleReturn(record) {
      try {
        await this.$confirm(`确定要归还《${record.bookTitle}》吗？`, '确认归还', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
        
        const response = await returnBook(record.id)
        
        if (response.data && response.data.code === 200) {
          this.$message.success('归还成功！')
          await this.loadBorrowRecords()
        } else {
          this.$message.error(response.data?.message || '归还失败')
        }
      } catch (error) {
        if (error !== 'cancel') {
          console.error('归还失败:', error)
          this.$message.error('归还失败，请重试')
        }
      }
    },
    
    async handleRenew(record) {
      try {
        await this.$confirm(`确定要续借《${record.bookTitle}》30天吗？`, '确认续借', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
        
        const response = await renewBook(record.id, 30)
        
        if (response.data && response.data.code === 200) {
          this.$message.success('续借成功！')
          await this.loadBorrowRecords()
        } else {
          this.$message.error(response.data?.message || '续借失败')
        }
      } catch (error) {
        if (error !== 'cancel') {
          console.error('续借失败:', error)
          this.$message.error('续借失败，请重试')
        }
      }
    },
    
    getStatusType(status) {
      const statusMap = {
        0: 'primary',   // 借阅中
        1: 'success',   // 已归还
        2: 'danger'     // 逾期
      }
      return statusMap[status] || 'info'
    },
    
    getStatusText(status) {
      const statusMap = {
        0: '借阅中',
        1: '已归还',
        2: '逾期'
      }
      return statusMap[status] || '未知'
    },
    
    formatDate(date) {
      if (!date) return '-'
      return new Date(date).toLocaleDateString('zh-CN')
    },
    
    handleSizeChange(size) {
      this.pagination.size = size
      this.pagination.current = 1
      this.loadBorrowRecords()
    },
    
    handleCurrentChange(current) {
      this.pagination.current = current
      this.loadBorrowRecords()
    },
    
    async refreshData() {
      await this.loadBorrowRecords()
    }
  }
}
</script>

<style scoped>
.my-borrow {
  padding: 20px;
}

.book-link {
  color: #409EFF;
  text-decoration: none;
}

.book-link:hover {
  text-decoration: underline;
}

.pagination-container {
  margin-top: 20px;
  text-align: center;
}
</style>