<template>
  <div class="book-add-container">
    <el-card class="add-card">
      <div slot="header" class="card-header">
        <span><i class="el-icon-circle-plus"></i> 图书入库</span>
        <el-button type="primary" size="small" @click="goBack">
          <i class="el-icon-arrow-left"></i> 返回首页
        </el-button>
      </div>

      <!-- 步骤指示器 -->
      <el-steps :active="currentStep" align-center class="steps-container">
        <el-step title="基础信息" description="填写图书基本信息"></el-step>
        <el-step title="图书详情" description="填写图书详细信息"></el-step>
        <el-step title="完成" description="入库完成"></el-step>
      </el-steps>

      <!-- 基础信息表单 -->
      <div v-if="currentStep === 0" class="form-section">
        <el-form
          ref="basicForm"
          :model="basicForm"
          :rules="basicRules"
          label-width="120px"
          class="book-form"
        >
          <el-divider content-position="left">基本信息</el-divider>

          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="ISBN号" prop="isbn">
                <el-input
                  v-model="basicForm.isbn"
                  placeholder="请输入ISBN号"
                  clearable
                  @blur="validateIsbnFormat"
                />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="图书标题" prop="title">
                <el-input
                  v-model="basicForm.title"
                  placeholder="请输入图书标题"
                  clearable
                />
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="作者" prop="author">
                <el-input
                  v-model="basicForm.author"
                  placeholder="请输入作者"
                  clearable
                />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="出版社" prop="publisher">
                <el-input
                  v-model="basicForm.publisher"
                  placeholder="请输入出版社"
                  clearable
                />
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="出版日期" prop="publishDate">
                <el-date-picker
                  v-model="basicForm.publishDate"
                  type="date"
                  placeholder="选择出版日期"
                  value-format="yyyy-MM-dd"
                  style="width: 100%"
                />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="图书分类" prop="categoryId">
                <el-select
                  v-model="basicForm.categoryId"
                  placeholder="请选择分类"
                  style="width: 100%"
                  clearable
                  filterable
                >
                  <el-option
                    v-for="category in categories"
                    :key="category.id"
                    :label="category.name"
                    :value="category.id"
                  />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="库存数量" prop="stock">
                <el-input-number
                  v-model="basicForm.stock"
                  :min="1"
                  :max="1000"
                  controls-position="right"
                  style="width: 100%"
                />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="图书状态" prop="status">
                <el-radio-group v-model="basicForm.status">
                  <el-radio :label="1">可借阅</el-radio>
                  <el-radio :label="0">不可借阅</el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
          </el-row>

          <el-form-item label="位置信息" prop="location">
            <el-input
              v-model="basicForm.location"
              placeholder="请输入图书在图书馆中的位置"
              clearable
            />
          </el-form-item>

          <el-form-item label="图书描述" prop="description">
            <el-input
              type="textarea"
              :rows="3"
              v-model="basicForm.description"
              placeholder="请输入图书描述"
              maxlength="500"
              show-word-limit
            />
          </el-form-item>

          <el-form-item>
            <el-button
              type="primary"
              @click="submitBasicForm"
              :loading="basicLoading"
            >
              下一步：填写图书详情
            </el-button>
            <el-button @click="resetBasicForm">重置</el-button>
            <el-button @click="goBack">取消</el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 图书详情表单 -->
      <div v-else-if="currentStep === 1" class="form-section">
        <el-form
          ref="detailForm"
          :model="detailForm"
          :rules="detailRules"
          label-width="120px"
          class="book-form"
        >
          <el-divider content-position="left">图书详情</el-divider>

          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="封面图片">
                <el-upload
                  class="avatar-uploader"
                  action="#"
                  :show-file-list="false"
                  :before-upload="beforeAvatarUpload"
                  :http-request="handleAvatarUpload"
                >
                  <div
                    v-if="detailForm.coverImage"
                    class="avatar-preview"
                  ></div>
                  <i v-else class="el-icon-plus avatar-uploader-icon"></i>
                </el-upload>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="页数" prop="pages">
                <el-input-number
                  v-model="detailForm.pages"
                  :min="1"
                  :max="10000"
                  controls-position="right"
                  style="width: 100%"
                />
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="语言" prop="language">
                <el-select
                  v-model="detailForm.language"
                  placeholder="请选择语言"
                  style="width: 100%"
                >
                  <el-option label="中文" value="中文" />
                  <el-option label="英文" value="英文" />
                  <el-option label="日文" value="日文" />
                  <el-option label="其他" value="其他" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="装帧格式" prop="format">
                <el-select
                  v-model="detailForm.format"
                  placeholder="请选择装帧格式"
                  style="width: 100%"
                >
                  <el-option label="平装" value="平装" />
                  <el-option label="精装" value="精装" />
                  <el-option label="线装" value="线装" />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>

          <el-form-item label="图书简介" prop="introduction">
            <el-input
              type="textarea"
              :rows="4"
              v-model="detailForm.introduction"
              placeholder="请输入详细的图书简介"
              maxlength="1000"
              show-word-limit
            />
          </el-form-item>

          <el-form-item label="作者简介" prop="authorIntro">
            <el-input
              type="textarea"
              :rows="3"
              v-model="detailForm.authorIntro"
              placeholder="请输入作者简介"
              maxlength="500"
              show-word-limit
            />
          </el-form-item>

          <el-form-item label="编辑推荐" prop="editorRecommend">
            <el-input
              type="textarea"
              :rows="3"
              v-model="detailForm.editorRecommend"
              placeholder="请输入编辑推荐内容"
              maxlength="500"
              show-word-limit
            />
          </el-form-item>

          <el-form-item label="目录" prop="catalog">
            <el-input
              type="textarea"
              :rows="4"
              v-model="detailForm.catalog"
              placeholder="请输入图书目录"
              maxlength="2000"
              show-word-limit
            />
          </el-form-item>

          <el-form-item>
            <el-button
              type="primary"
              @click="submitDetailForm"
              :loading="detailLoading"
            >
              确认入库
            </el-button>
            <el-button @click="currentStep = 0">上一步</el-button>
            <el-button @click="goBack">取消</el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 完成页面 -->
      <div v-else-if="currentStep === 2" class="success-section">
        <el-result
          icon="success"
          title="图书入库成功"
          :sub-title="`图书《${basicForm.title}》已成功入库`"
        >
          <template slot="extra">
            <el-button type="primary" @click="goToBookDetail">
              查看图书详情
            </el-button>
            <el-button @click="addAnotherBook">继续添加图书</el-button>
            <el-button @click="goBack">返回首页</el-button>
          </template>
        </el-result>
      </div>
    </el-card>
  </div>
</template>

<script>
import { addBook, getBookCategories } from '@/api/books'
import { saveBookDetail } from '@/api/bookDetail'

export default {
  name: 'BookAdd',
  data() {
    // ISBN验证方法
    const validateIsbn = (rule, value, callback) => {
      if (!value) {
        return callback(new Error('请输入ISBN号'))
      }
      
      const isbn = value.replace(/[-\s]/g, '')
      
      if (isbn.length < 10 || isbn.length > 20) {
        return callback(new Error('ISBN号长度应在10-20个字符之间'))
      }
      
      if (!/^[0-9Xx-]+$/.test(value)) {
        return callback(new Error('ISBN号只能包含数字、X和连字符'))
      }
      
      callback()
    }

    return {
      currentStep: 0,
      bookId: null,
      
      basicForm: {
        isbn: '',
        title: '',
        author: '',
        publisher: '',
        publishDate: '',
        categoryId: null,
        stock: 1,
        status: 1,
        location: '',
        description: ''
      },
      
      detailForm: {
        coverImage: '',
        pages: null,
        language: '中文',
        format: '平装',
        introduction: '',
        authorIntro: '',
        editorRecommend: '',
        catalog: ''
      },
      
      categories: [],
      basicLoading: false,
      detailLoading: false,
      
      basicRules: {
        isbn: [
          { required: true, message: '请输入ISBN号', trigger: 'blur' },
          { validator: validateIsbn, trigger: 'blur' }
        ],
        title: [
          { required: true, message: '请输入图书标题', trigger: 'blur' },
          { min: 1, max: 200, message: '标题长度在1到200个字符之间', trigger: 'blur' }
        ],
        author: [
          { required: true, message: '请输入作者', trigger: 'blur' },
          { min: 1, max: 100, message: '作者名称长度在1到100个字符之间', trigger: 'blur' }
        ],
        publisher: [
          { required: true, message: '请输入出版社', trigger: 'blur' },
          { min: 1, max: 100, message: '出版社名称长度在1到100个字符之间', trigger: 'blur' }
        ],
        publishDate: [
          { required: true, message: '请选择出版日期', trigger: 'change' }
        ],
        categoryId: [
          { required: true, message: '请选择图书分类', trigger: 'change' }
        ],
        stock: [
          { required: true, message: '请输入库存数量', trigger: 'blur' },
          { type: 'number', min: 1, message: '库存数量至少为1', trigger: 'blur' }
        ],
        location: [
          { required: true, message: '请输入位置信息', trigger: 'blur' }
        ]
      },
      
      detailRules: {
        pages: [
          { type: 'number', min: 1, message: '页数必须大于0', trigger: 'blur' }
        ],
        language: [
          { required: true, message: '请选择语言', trigger: 'change' }
        ],
        format: [
          { required: true, message: '请选择装帧格式', trigger: 'change' }
        ]
      }
    }
  },
  async mounted() {
    await this.loadCategories()
    this.checkAdminPermission()
  },
  methods: {
    // 检查管理员权限
    checkAdminPermission() {
      const userInfoStr = localStorage.getItem('userInfo')
      if (userInfoStr) {
        try {
          const userInfo = JSON.parse(userInfoStr)
          if (userInfo.role !== 1) {
            this.$message.error('需要管理员权限才能访问此功能')
            this.$router.push('/')
            return
          }
        } catch (error) {
          console.error('解析用户信息失败:', error)
          this.$router.push('/')
        }
      } else {
        this.$router.push('/login')
      }
    },

    // 加载分类列表
    async loadCategories() {
      try {
        const response = await getBookCategories()
        if (response.code === 200) {
          this.categories = response.data || []
        } else {
          this.$message.error('加载分类列表失败: ' + response.message)
        }
      } catch (error) {
        console.error('加载分类列表失败:', error)
        this.$message.error('加载分类列表失败')
      }
    },

    // ISBN格式验证
    validateIsbnFormat() {
      if (this.basicForm.isbn) {
        const isbn = this.basicForm.isbn.replace(/[-\s]/g, '')
        if (isbn.length !== 10 && isbn.length !== 13) {
          this.$message.warning('ISBN号格式不正确，应为10位或13位')
        }
      }
    },

    // 图片上传前验证
    beforeAvatarUpload(file) {
      const isJPG = file.type === 'image/jpeg' || file.type === 'image/png'
      const isLt2M = file.size / 1024 / 1024 < 2

      if (!isJPG) {
        this.$message.error('上传图片只能是 JPG/PNG 格式!')
        return false
      }
      if (!isLt2M) {
        this.$message.error('上传图片大小不能超过 2MB!')
        return false
      }
      return isJPG && isLt2M
    },

    // 处理图片上传
    handleAvatarUpload(options) {
      const reader = new FileReader()
      reader.onload = () => {
        this.detailForm.coverImage = reader.result
        this.$message.success('图片上传成功')
      }
      reader.onerror = () => {
        this.$message.error('图片上传失败')
      }
      reader.readAsDataURL(options.file)
    },

    // 修复日期格式问题 - 多种格式尝试
    formatDateForBackend(dateString) {
      if (!dateString) return null
      
      try {
        // 方法1: 直接使用前端选择的格式 (yyyy-MM-dd)
        if (dateString && typeof dateString === 'string') {
          // 检查是否已经是正确的格式
          if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
            return dateString + ' 00:00:00' // 添加时间部分
          }
        }
        
        // 方法2: 如果是Date对象，格式化为yyyy-MM-dd
        if (dateString instanceof Date) {
          const year = dateString.getFullYear()
          const month = String(dateString.getMonth() + 1).padStart(2, '0')
          const day = String(dateString.getDate()).padStart(2, '0')
          return `${year}-${month}-${day} 00:00:00`
        }
        
        // 方法3: 尝试解析各种格式
        const date = new Date(dateString)
        if (!isNaN(date.getTime())) {
          const year = date.getFullYear()
          const month = String(date.getMonth() + 1).padStart(2, '0')
          const day = String(date.getDate()).padStart(2, '0')
          return `${year}-${month}-${day} 00:00:00`
        }
        
        console.warn('无法解析日期格式:', dateString)
        return null
      } catch (error) {
        console.error('日期格式化错误:', error)
        return null
      }
    },

    // 提交基础信息表单
    async submitBasicForm() {
      try {
        console.log('开始基础信息表单验证...')
        
        // 验证表单
        const valid = await this.$refs.basicForm.validate()
        if (!valid) {
          this.$message.warning('请检查表单数据是否正确')
          return
        }
        
        console.log('基础信息表单验证通过，开始提交数据...')
        this.basicLoading = true
        
        // 修复日期格式问题 - 使用更简单的格式
        let publishDate = this.basicForm.publishDate
        console.log('原始日期:', publishDate)
        
        // 如果日期是字符串格式，直接使用
        if (publishDate && typeof publishDate === 'string') {
          // 确保格式为 yyyy-MM-dd
          if (/^\d{4}-\d{2}-\d{2}$/.test(publishDate)) {
            publishDate = publishDate + ' 00:00:00'
          }
        } else if (publishDate instanceof Date) {
          // 如果是Date对象，格式化为字符串
          const year = publishDate.getFullYear()
          const month = String(publishDate.getMonth() + 1).padStart(2, '0')
          const day = String(publishDate.getDate()).padStart(2, '0')
          publishDate = `${year}-${month}-${day} 00:00:00`
        }
        
        console.log('格式化后日期:', publishDate)
        
        // 准备提交数据 - 使用更保守的格式
        const bookData = {
          isbn: this.basicForm.isbn.trim(),
          title: this.basicForm.title.trim(),
          author: this.basicForm.author.trim(),
          publisher: this.basicForm.publisher.trim(),
          publishDate: publishDate, // 使用处理后的日期
          categoryId: this.basicForm.categoryId,
          stock: Number(this.basicForm.stock) || 1,
          status: Number(this.basicForm.status) || 1,
          location: this.basicForm.location.trim(),
          description: this.basicForm.description.trim()
        }
        
        console.log('提交的图书基础数据:', bookData)
        
        // 调用API添加图书
        const bookResponse = await addBook(bookData)
        console.log('图书添加响应:', bookResponse)
        
        if (bookResponse.code === 200) {
          this.bookId = bookResponse.data.id || bookResponse.data
          console.log('获取到图书ID:', this.bookId)
          
          if (this.bookId) {
            this.$message.success('图书基础信息添加成功！')
            this.currentStep = 1 // 进入下一步
          } else {
            this.$message.error('获取图书ID失败')
          }
        } else {
          this.$message.error('添加图书失败: ' + (bookResponse.message || '未知错误'))
        }
      } catch (error) {
        console.error('提交基础信息过程中发生错误:', error)
        if (error && error.message) {
          if (error.message.includes('validate')) {
            console.log('表单验证错误，已处理')
          } else {
            this.$message.error('提交失败: ' + error.message)
          }
        } else {
          this.$message.error('提交失败，请检查网络连接')
        }
      } finally {
        this.basicLoading = false
      }
    },

    // 提交详情信息表单
    async submitDetailForm() {
      try {
        console.log('开始详情信息表单验证...')
        
        // 验证表单
        const valid = await this.$refs.detailForm.validate()
        if (!valid) {
          this.$message.warning('请检查详情表单数据是否正确')
          return
        }
        
        console.log('详情信息表单验证通过，开始提交数据...')
        this.detailLoading = true
        
        if (!this.bookId) {
          this.$message.error('图书ID不存在，请先完成基础信息录入')
          this.currentStep = 0
          return
        }
        
        // 准备详情数据
        const detailData = {
          bookId: this.bookId,
          coverImage: this.detailForm.coverImage || '',
          pages: Number(this.detailForm.pages) || 0,
          language: this.detailForm.language || '中文',
          format: this.detailForm.format || '平装',
          introduction: this.detailForm.introduction || '',
          authorIntro: this.detailForm.authorIntro || '',
          editorRecommend: this.detailForm.editorRecommend || '',
          catalog: this.detailForm.catalog || ''
        }
        
        console.log('提交的详情数据:', detailData)
        
        // 保存图书详情信息
        const detailResponse = await saveBookDetail(detailData)
        console.log('详情保存响应:', detailResponse)
        
        if (detailResponse.code === 200) {
          this.$message.success('图书详情信息保存成功！')
          this.currentStep = 2 // 进入完成步骤
        } else {
          this.$message.error('保存图书详情失败: ' + (detailResponse.message || '未知错误'))
        }
      } catch (error) {
        console.error('提交详情信息过程中发生错误:', error)
        if (error && error.message) {
          this.$message.error('保存详情失败: ' + error.message)
        } else {
          this.$message.error('保存详情失败，请检查网络连接')
        }
      } finally {
        this.detailLoading = false
      }
    },

    // 重置基础信息表单
    resetBasicForm() {
      this.$refs.basicForm.clearValidate()
      this.basicForm = {
        isbn: '',
        title: '',
        author: '',
        publisher: '',
        publishDate: '',
        categoryId: null,
        stock: 1,
        status: 1,
        location: '',
        description: ''
      }
      this.$message.info('基础信息表单已重置')
    },

    // 查看图书管理
    goToBookManage() {
      this.$router.push('/books/search')
    },

    // 继续添加图书
    addAnotherBook() {
      this.currentStep = 0
      this.bookId = null
      this.resetBasicForm()
      this.detailForm = {
        coverImage: '',
        pages: null,
        language: '中文',
        format: '平装',
        introduction: '',
        authorIntro: '',
        editorRecommend: '',
        catalog: ''
      }
      if (this.$refs.detailForm) {
        this.$refs.detailForm.clearValidate()
      }
    },

    goToBookDetail() {
      if (this.bookId) {
        console.log('跳转到图书详情页面，图书ID:', this.bookId)
        this.$router.push(`/books/${this.bookId}`)
      } else {
        this.$message.warning('无法获取图书ID，将跳转到图书搜索页面')
        this.$router.push('/books/search')
      }
    },

    // 返回首页
    goBack() {
      this.$router.push('/')
    }
  }
}
</script>

<style scoped>
.book-add-container {
  padding: 20px;
  background-color: #f5f7fa;
  min-height: 100vh;
}

.add-card {
  max-width: 1000px;
  margin: 0 auto;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 18px;
  font-weight: bold;
}

.steps-container {
  margin: 20px 0;
  padding: 20px;
  background-color: #fff;
  border-radius: 4px;
}

.form-section {
  padding: 20px;
}

.book-form {
  padding: 20px;
}

.avatar-uploader {
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  width: 178px;
  height: 178px;
}

.avatar-uploader:hover {
  border-color: #409eff;
}

.avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 178px;
  height: 178px;
  line-height: 178px;
  text-align: center;
}

.avatar {
  width: 100%;
  height: 100%;
  display: block;
  object-fit: cover;
}

.avatar-preview {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.el-divider {
  margin: 30px 0 20px 0;
}

.el-divider__text {
  background-color: #f5f7fa;
  font-weight: bold;
  color: #409eff;
}

.success-section {
  padding: 40px 20px;
  text-align: center;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .book-add-container {
    padding: 10px;
  }

  .form-section {
    padding: 10px;
  }

  .book-form {
    padding: 10px;
  }

  .avatar-uploader {
    width: 120px;
    height: 120px;
  }

  .avatar-uploader-icon {
    width: 120px;
    height: 120px;
    line-height: 120px;
  }
}
</style>
