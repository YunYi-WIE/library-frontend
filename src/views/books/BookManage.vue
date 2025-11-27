<template>
  <div class="book-manage">
    <el-card>
      <div slot="header" class="card-header">
        <span><i class="el-icon-notebook-2"></i> 图书管理</span>
        <el-button type="primary" icon="el-icon-plus" @click="handleAddBook">
          添加图书
        </el-button>
      </div>

      <!-- 搜索区域 -->
      <el-form :model="searchForm" inline class="search-form">
        <el-form-item label="关键词">
          <el-input
            v-model="searchForm.keyword"
            placeholder="书名/作者/ISBN"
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
              v-for="category in categories"
              :key="category.id"
              :label="category.name"
              :value="category.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select
            v-model="searchForm.status"
            placeholder="请选择状态"
            clearable
          >
            <el-option label="可借阅" :value="1" />
            <el-option label="不可借阅" :value="0" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" @click="handleSearch">
            搜索
          </el-button>
          <el-button icon="el-icon-refresh" @click="handleReset">
            重置
          </el-button>
        </el-form-item>
      </el-form>

      <!-- 图书列表 -->
      <el-table
        v-loading="loading"
        :data="bookList"
        border
        style="width: 100%"
        empty-text="暂无数据"
      >
        <!-- 移除ID列 -->
        <el-table-column prop="title" label="书名" min-width="200" />
        <el-table-column prop="author" label="作者" width="120" />
        <el-table-column prop="isbn" label="ISBN" width="150" />
        <el-table-column prop="category" label="分类" width="120">
          <template slot-scope="scope">
            <el-tag type="primary">{{
              getCategoryName(scope.row.categoryId)
            }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="publisher" label="出版社" width="150" />
        <el-table-column prop="stock" label="库存" width="100">
          <template slot-scope="scope">
            <el-tag :type="scope.row.stock > 0 ? 'success' : 'danger'">
              {{ scope.row.stock }} 本
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template slot-scope="scope">
            <el-tag :type="scope.row.status === 1 ? 'success' : 'danger'">
              {{ scope.row.status === 1 ? '可借阅' : '不可借阅' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="location" label="位置" width="150" />
        <el-table-column label="操作" width="200" fixed="right">
          <template slot-scope="scope">
            <el-button
              type="primary"
              size="mini"
              @click="handleEdit(scope.row)"
            >
              编辑
            </el-button>
            <el-button
              type="warning"
              size="mini"
              @click="handleAdjustStock(scope.row)"
            >
              调库存
            </el-button>
            <el-button
              type="danger"
              size="mini"
              @click="handleDelete(scope.row)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <el-pagination
        style="margin-top: 20px; text-align: right"
        :current-page="pagination.page"
        :page-sizes="[10, 20, 50, 100]"
        :page-size="pagination.limit"
        layout="total, sizes, prev, pager, next, jumper"
        :total="pagination.total"
        @size-change="handleSizeChange"
        @current-change="handlePageChange"
      />
    </el-card>

    <!-- 编辑图书对话框 -->
    <el-dialog
      :title="editDialog.title"
      :visible.sync="editDialog.visible"
      width="600px"
      :before-close="handleCancelEdit"
    >
      <el-form
        ref="editForm"
        :model="editForm"
        :rules="editRules"
        label-width="100px"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="书名" prop="title">
              <el-input v-model="editForm.title" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="作者" prop="author">
              <el-input v-model="editForm.author" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="ISBN" prop="isbn">
              <el-input v-model="editForm.isbn" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="出版社" prop="publisher">
              <el-input v-model="editForm.publisher" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="分类" prop="categoryId">
              <el-select
                v-model="editForm.categoryId"
                placeholder="请选择分类"
                style="width: 100%"
                clearable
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
          <el-col :span="12">
            <el-form-item label="状态" prop="status">
              <el-radio-group v-model="editForm.status">
                <el-radio :label="1">可借阅</el-radio>
                <el-radio :label="0">不可借阅</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="位置" prop="location">
          <el-input v-model="editForm.location" />
        </el-form-item>

        <el-form-item label="描述" prop="description">
          <el-input
            type="textarea"
            :rows="3"
            v-model="editForm.description"
            placeholder="请输入图书描述"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>
      </el-form>

      <span slot="footer" class="dialog-footer">
        <el-button @click="handleCancelEdit">取消</el-button>
        <el-button
          type="primary"
          :loading="editLoading"
          @click="handleSaveEdit"
        >
          保存
        </el-button>
      </span>
    </el-dialog>

    <!-- 调整库存对话框 -->
    <el-dialog
      title="调整库存"
      :visible.sync="stockDialog.visible"
      width="400px"
    >
      <el-form label-width="80px">
        <el-form-item label="当前库存">
          <span style="font-weight: bold; color: #409eff">
            {{ currentBook.stock }} 本
          </span>
        </el-form-item>
        <el-form-item label="调整方式">
          <el-radio-group v-model="stockDialog.adjustType">
            <el-radio label="set">设置为</el-radio>
            <el-radio label="add">增加</el-radio>
            <el-radio label="reduce">减少</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="数量" prop="quantity">
          <el-input-number
            v-model="stockDialog.quantity"
            :min="0"
            :max="10000"
            controls-position="right"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="新库存">
          <span style="font-weight: bold; color: #67c23a">
            {{ calculatedStock }} 本
          </span>
        </el-form-item>
      </el-form>

      <span slot="footer" class="dialog-footer">
        <el-button @click="stockDialog.visible = false">取消</el-button>
        <el-button
          type="primary"
          :loading="stockLoading"
          @click="handleSaveStock"
        >
          确认调整
        </el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import request from '@/utils/request';
import { updateBook, deleteBook, getBookCategories } from '@/api/books';

export default {
  name: 'BookManage',
  data() {
    return {
      loading: false,
      bookList: [],
      categories: [],
      searchForm: {
        keyword: '',
        category: '',
        status: '',
      },
      pagination: {
        page: 1,
        limit: 10,
        total: 0,
      },

      // 编辑对话框相关
      editDialog: {
        visible: false,
        title: '编辑图书',
        isEdit: false,
      },
      editForm: {
        id: null,
        title: '',
        author: '',
        isbn: '',
        publisher: '',
        categoryId: null,
        status: 1,
        location: '',
        description: '',
      },
      editLoading: false,
      editRules: {
        title: [{ required: true, message: '请输入书名', trigger: 'blur' }],
        author: [{ required: true, message: '请输入作者', trigger: 'blur' }],
        isbn: [{ required: true, message: '请输入ISBN', trigger: 'blur' }],
      },

      // 库存调整相关
      stockDialog: {
        visible: false,
        adjustType: 'set',
        quantity: 0,
      },
      stockLoading: false,
      currentBook: {},
    };
  },
  computed: {
    calculatedStock() {
      const currentStock = this.currentBook.stock || 0;
      switch (this.stockDialog.adjustType) {
        case 'set':
          return this.stockDialog.quantity;
        case 'add':
          return currentStock + this.stockDialog.quantity;
        case 'reduce':
          return Math.max(0, currentStock - this.stockDialog.quantity);
        default:
          return currentStock;
      }
    },
  },
  async mounted() {
    await this.loadCategories();
    await this.loadBooks();
  },
  methods: {
    // 根据分类ID获取分类名称
    getCategoryName(categoryId) {
      if (!categoryId) return '未分类';
      const category = this.categories.find((cat) => cat.id === categoryId);
      return category ? category.name : '未分类';
    },

    async loadCategories() {
      try {
        const response = await getBookCategories();
        if (response.code === 200) {
          this.categories = response.data || [];
        }
      } catch (error) {
        console.error('加载分类失败:', error);
        this.$message.error('加载分类失败');
      }
    },

    async loadBooks() {
      try {
        this.loading = true;
        const params = {
          page: this.pagination.page,
          size: this.pagination.limit,
        };

        // 构建搜索参数
        if (this.searchForm.keyword) {
          params.keyword = this.searchForm.keyword;
        }
        if (this.searchForm.category) {
          params.categoryId = this.searchForm.category; // 使用分类ID
        }
        if (this.searchForm.status !== '') {
          params.status = this.searchForm.status;
        }

        console.log('📤 发送搜索参数:', params);

        // 使用高级搜索接口，它支持分类ID
        const response = await request.get('/api/books/search/advanced', {
          params,
        });

        if (response.code === 200) {
          const pageData = response.data;
          if (pageData && pageData.records) {
            this.bookList = pageData.records;
            this.pagination.total = pageData.total || 0;
            this.$message.success(`找到 ${this.pagination.total} 条记录`);
          } else {
            this.bookList = [];
            this.pagination.total = 0;
            this.$message.info('没有找到符合条件的图书');
          }
        } else {
          this.$message.error(response.message || '获取图书列表失败');
          this.bookList = [];
          this.pagination.total = 0;
        }
      } catch (error) {
        console.error('❌ 加载图书失败:', error);
        this.$message.error('加载图书失败，请检查网络连接');
        this.bookList = [];
        this.pagination.total = 0;
      } finally {
        this.loading = false;
      }
    },

    handleSearch() {
      this.pagination.page = 1;
      this.loadBooks();
    },

    handleReset() {
      this.searchForm = {
        keyword: '',
        category: '',
        status: '',
      };
      this.pagination.page = 1;
      this.loadBooks();
    },

    handlePageChange(page) {
      this.pagination.page = page;
      this.loadBooks();
    },

    handleSizeChange(size) {
      this.pagination.limit = size;
      this.pagination.page = 1;
      this.loadBooks();
    },

    handleAddBook() {
      this.$router.push('/books/add');
    },

    handleEdit(book) {
      this.editDialog.visible = true;
      this.editDialog.title = '编辑图书';
      this.editDialog.isEdit = true;

      // 填充表单数据
      this.$nextTick(() => {
        this.editForm = {
          id: book.id,
          title: book.title,
          author: book.author,
          isbn: book.isbn,
          publisher: book.publisher || '',
          categoryId: book.categoryId,
          status: book.status,
          location: book.location || '',
          description: book.description || '',
        };
      });
    },

    handleCancelEdit() {
      this.editDialog.visible = false;
      if (this.$refs.editForm) {
        this.$refs.editForm.clearValidate();
      }
      this.editForm = {
        id: null,
        title: '',
        author: '',
        isbn: '',
        publisher: '',
        categoryId: null,
        status: 1,
        location: '',
        description: '',
      };
    },

    async handleSaveEdit() {
      try {
        const valid = await this.$refs.editForm.validate();
        if (!valid) return;

        this.editLoading = true;
        const response = await updateBook(this.editForm);

        if (response.code === 200) {
          this.$message.success('保存成功');
          this.editDialog.visible = false;
          await this.loadBooks();
        } else {
          this.$message.error(response.message || '保存失败');
        }
      } catch (error) {
        console.error('保存失败:', error);
        this.$message.error('保存失败');
      } finally {
        this.editLoading = false;
      }
    },

    handleAdjustStock(book) {
      this.currentBook = { ...book };
      this.stockDialog = {
        visible: true,
        adjustType: 'set',
        quantity: book.stock,
      };
    },

    async handleSaveStock() {
      try {
        if (this.stockDialog.quantity < 0) {
          this.$message.warning('库存数量不能为负数');
          return;
        }

        this.stockLoading = true;
        const newStock = this.calculatedStock;

        const updateData = {
          id: this.currentBook.id,
          stock: newStock,
        };

        const response = await updateBook(updateData);

        if (response.code === 200) {
          this.$message.success('库存调整成功');
          this.stockDialog.visible = false;
          await this.loadBooks();
        } else {
          this.$message.error(response.message || '库存调整失败');
        }
      } catch (error) {
        console.error('库存调整失败:', error);
        this.$message.error('库存调整失败');
      } finally {
        this.stockLoading = false;
      }
    },

    async handleDelete(book) {
      try {
        await this.$confirm(
          `确定要删除图书《${book.title}》吗？<br><small style="color: #f56c6c">如果该图书存在借阅记录，删除操作将会失败。</small>`,
          '确认删除',
          {
            type: 'warning',
            confirmButtonText: '确定删除',
            cancelButtonText: '取消',
            dangerouslyUseHTMLString: true,
          },
        );

        const response = await deleteBook(book.id);
        if (response.code === 200) {
          this.$message.success('删除成功');
          await this.loadBooks();
        } else {
          this.$message.error(response.message || '删除失败');
        }
      } catch (error) {
        if (error !== 'cancel') {
          // console.error('删除失败:', error);
          // 根据错误信息提供更友好的提示
          if (error.message && error.message.includes('借阅记录')) {
            // this.$message.warning('删除失败：' + error.message);
          } else {
            this.$message.error('删除失败');
          }
        }
      }
    },
  },
};
</script>

<style scoped>
.book-manage {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.search-form {
  margin-bottom: 20px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>
