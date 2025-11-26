<template>
  <div class="reader-management">
    <!-- 页面标题和操作栏 -->
    <div class="page-header">
      <div class="header-left">
        <el-button 
          type="text" 
          icon="el-icon-arrow-left" 
          @click="$router.back()"
          class="back-button"
        >
          返回
        </el-button>
        <h1>读者管理</h1>
      </div>
      <div class="header-actions">
        <el-button type="primary" @click="handleAddUser">
          <i class="el-icon-plus"></i> 新增读者
        </el-button>
      </div>
    </div>

    <!-- 搜索条件 -->
    <el-card class="search-card">
      <div class="search-form">
        <el-form :model="searchForm" ref="searchFormRef" :inline="true">
          <el-form-item label="用户名" prop="username">
            <el-input
              v-model="searchForm.username"
              placeholder="请输入用户名"
              clearable
              style="width: 150px"
            />
          </el-form-item>
          <el-form-item label="真实姓名" prop="realName">
            <el-input
              v-model="searchForm.realName"
              placeholder="请输入真实姓名"
              clearable
              style="width: 150px"
            />
          </el-form-item>
          <el-form-item label="手机号" prop="phone">
            <el-input
              v-model="searchForm.phone"
              placeholder="请输入手机号"
              clearable
              style="width: 150px"
            />
          </el-form-item>
          <el-form-item label="状态" prop="status">
            <el-select
              v-model="searchForm.status"
              placeholder="请选择状态"
              clearable
            >
              <el-option label="启用" :value="1" />
              <el-option label="禁用" :value="0" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">
              <i class="el-icon-search"></i> 搜索
            </el-button>
            <el-button @click="handleReset">
              <i class="el-icon-refresh"></i> 重置
            </el-button>
          </el-form-item>
        </el-form>
      </div>
    </el-card>

    <!-- 用户列表表格 -->
    <el-card>
      <el-table
        :data="userList"
        v-loading="loading"
        empty-text="暂无数据"
        stripe
      >
        <el-table-column type="index" label="序号" width="60" align="center" />

        <el-table-column label="用户名" min-width="120">
          <template slot-scope="scope">
            <div class="user-info">
              <el-avatar :size="32" :src="scope.row.avatar" class="user-avatar">
                <i v-if="!scope.row.avatar" class="el-icon-user-solid"></i>
              </el-avatar>
              <span class="username">{{ scope.row.username }}</span>
            </div>
          </template>
        </el-table-column>

        <el-table-column prop="realName" label="真实姓名" min-width="100" />

        <el-table-column prop="phone" label="手机号" min-width="120" />

        <el-table-column prop="email" label="邮箱" min-width="150" />

        <el-table-column label="角色" width="100" align="center">
          <template slot-scope="scope">
            <el-tag
              :type="scope.row.role === 1 ? 'danger' : 'primary'"
              size="small"
            >
              {{ scope.row.role === 1 ? '管理员' : '普通用户' }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column label="状态" width="80" align="center">
          <template slot-scope="scope">
            <el-switch
              v-model="scope.row.status"
              :active-value="1"
              :inactive-value="0"
              @change="handleStatusChange(scope.row)"
            />
          </template>
        </el-table-column>

        <el-table-column prop="createTime" label="创建时间" width="160">
          <template slot-scope="scope">
            {{ formatDate(scope.row.createTime) }}
          </template>
        </el-table-column>

        <el-table-column label="操作" width="200" fixed="right" align="center">
          <template slot-scope="scope">
            <el-button
              type="text"
              size="mini"
              @click="handleEdit(scope.row)"
              icon="el-icon-edit"
            >
              编辑
            </el-button>

            <el-button
              type="text"
              size="mini"
              @click="handleViewBorrow(scope.row)"
              icon="el-icon-notebook-2"
            >
              借阅记录
            </el-button>

            <el-button
              type="text"
              size="mini"
              @click="handleResetPassword(scope.row)"
              icon="el-icon-key"
            >
              重置密码
            </el-button>

            <el-popconfirm
              title="确定删除该用户吗？"
              @confirm="handleDelete(scope.row)"
            >
              <el-button
                slot="reference"
                type="text"
                size="mini"
                style="color: #f56c6c"
                icon="el-icon-delete"
              >
                删除
              </el-button>
            </el-popconfirm>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :current-page="pagination.current"
          :page-sizes="[10, 20, 50, 100]"
          :page-size="pagination.size"
          layout="total, sizes, prev, pager, next, jumper"
          :total="pagination.total"
        />
      </div>
    </el-card>

    <!-- 新增/编辑用户对话框 -->
    <el-dialog
      :title="dialogTitle"
      :visible.sync="dialogVisible"
      width="600px"
      @close="handleDialogClose"
    >
      <el-form
        ref="userFormRef"
        :model="userForm"
        :rules="userFormRules"
        label-width="80px"
      >
        <el-form-item label="用户名" prop="username">
          <el-input
            v-model="userForm.username"
            placeholder="请输入用户名"
            :disabled="isEdit"
          />
        </el-form-item>

        <!-- 新增：密码输入字段 -->
        <el-form-item 
          v-if="!isEdit" 
          label="密码" 
          prop="password"
          key="password"
        >
          <el-input
            v-model="userForm.password"
            type="password"
            placeholder="请输入密码"
            show-password
            autocomplete="new-password"
          />
          <div class="password-tips">
            <i class="el-icon-info"></i>
            密码长度6-20位，建议包含字母、数字和特殊字符
          </div>
        </el-form-item>

        <el-form-item label="真实姓名" prop="realName">
          <el-input v-model="userForm.realName" placeholder="请输入真实姓名" />
        </el-form-item>

        <el-form-item label="手机号" prop="phone">
          <el-input v-model="userForm.phone" placeholder="请输入手机号" />
        </el-form-item>

        <el-form-item label="邮箱" prop="email">
          <el-input v-model="userForm.email" placeholder="请输入邮箱" />
        </el-form-item>

        <el-form-item label="角色" prop="role">
          <el-radio-group v-model="userForm.role">
            <el-radio :label="0">普通用户</el-radio>
            <el-radio :label="1">管理员</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="userForm.status">
            <el-radio :label="1">启用</el-radio>
            <el-radio :label="0">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>

      <div slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitting">
          确定
        </el-button>
      </div>
    </el-dialog>

    <!-- 重置密码对话框 -->
    <el-dialog
      title="重置密码"
      :visible.sync="resetPasswordVisible"
      width="400px"
    >
      <el-form ref="resetFormRef" :model="resetForm" :rules="resetFormRules">
        <el-form-item label="新密码" prop="newPassword">
          <el-input
            v-model="resetForm.newPassword"
            type="password"
            placeholder="请输入新密码"
            show-password
          />
        </el-form-item>
        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input
            v-model="resetForm.confirmPassword"
            type="password"
            placeholder="请再次输入密码"
            show-password
          />
        </el-form-item>
      </el-form>
      <div slot="footer">
        <el-button @click="resetPasswordVisible = false">取消</el-button>
        <el-button type="primary" @click="handleResetPasswordSubmit">
          确定
        </el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import {
  getUserPageByCondition,
  addUser,
  updateUser,
  deleteUser,
  lockUser,
  unlockUser,
  checkUsernameUnique,
} from '@/api/user';

export default {
  name: 'ReaderManagement',
  data() {
    // 密码确认验证规则
    const validateConfirmPassword = (rule, value, callback) => {
      if (value !== this.resetForm.newPassword) {
        callback(new Error('两次输入密码不一致'));
      } else {
        callback();
      }
    };

    // 密码强度验证
    const validatePassword = (rule, value, callback) => {
      if (!value) {
        callback(new Error('请输入密码'));
        return;
      }
      
      if (value.length < 6) {
        callback(new Error('密码长度不能少于6位'));
        return;
      }
      
      if (value.length > 20) {
        callback(new Error('密码长度不能超过20位'));
        return;
      }
      
      // 可选：密码强度验证
      const hasLetter = /[a-zA-Z]/.test(value);
      const hasNumber = /[0-9]/.test(value);
      
      if (!hasLetter || !hasNumber) {
        callback(new Error('密码应包含字母和数字'));
        return;
      }
      
      callback();
    };

    return {
      loading: false,
      userList: [],
      searchForm: {
        username: '',
        realName: '',
        phone: '',
        status: null,
      },
      pagination: {
        current: 1,
        size: 10,
        total: 0,
      },
      dialogVisible: false,
      resetPasswordVisible: false,
      isEdit: false,
      submitting: false,
      currentUserId: null,
      dialogTitle: '新增用户',
      userForm: {
        username: '',
        password: '', // 新增密码字段
        realName: '',
        phone: '',
        email: '',
        role: 0,
        status: 1,
      },
      resetForm: {
        newPassword: '',
        confirmPassword: '',
      },
      userFormRules: {
        username: [
          { required: true, message: '请输入用户名', trigger: 'blur' },
          {
            min: 3,
            max: 20,
            message: '用户名长度为3-20个字符',
            trigger: 'blur',
          },
        ],
        password: [
          { required: true, message: '请输入密码', trigger: 'blur' },
          { validator: validatePassword, trigger: 'blur' },
        ],
        realName: [
          { required: true, message: '请输入真实姓名', trigger: 'blur' },
        ],
        phone: [
          {
            pattern: /^1[3-9]\d{9}$/,
            message: '请输入正确的手机号码',
            trigger: 'blur',
          },
        ],
        email: [
          { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' },
        ],
      },
      resetFormRules: {
        newPassword: [
          { required: true, message: '请输入新密码', trigger: 'blur' },
          { min: 6, message: '密码长度不能少于6位', trigger: 'blur' },
        ],
        confirmPassword: [
          { required: true, message: '请确认密码', trigger: 'blur' },
          { validator: validateConfirmPassword, trigger: 'blur' },
        ],
      },
    };
  },
  mounted() {
    this.loadUserList();
  },
  methods: {
    // 加载用户列表
    async loadUserList() {
      try {
        this.loading = true;
        const params = {
          page: this.pagination.current,
          size: this.pagination.size,
          ...this.searchForm,
        };

        // 移除空值参数
        Object.keys(params).forEach((key) => {
          if (params[key] === '' || params[key] === null) {
            delete params[key];
          }
        });

        const response = await getUserPageByCondition(
          params,
          this.pagination.current,
          this.pagination.size,
        );

        if (response.code === 200) {
          this.userList = response.data.records || [];
          this.pagination.total = response.data.total || 0;
        } else {
          this.$message.error(response.message || '获取用户列表失败');
        }
      } catch (error) {
        console.error('加载用户列表失败:', error);
        this.$message.error('加载用户列表失败');
      } finally {
        this.loading = false;
      }
    },

    // 搜索用户
    handleSearch() {
      this.pagination.current = 1;
      this.loadUserList();
    },

    // 重置搜索条件
    handleReset() {
      this.$refs.searchFormRef.resetFields();
      this.pagination.current = 1;
      this.loadUserList();
    },

    // 切换用户状态
    async handleStatusChange(user) {
      try {
        const action = user.status === 1 ? unlockUser : lockUser;
        const response = await action(user.id);

        if (response.code === 200) {
          this.$message.success(
            user.status === 1 ? '用户已启用' : '用户已禁用',
          );
          this.loadUserList();
        } else {
          // 操作失败，恢复状态
          user.status = user.status === 1 ? 0 : 1;
          this.$message.error(response.message || '操作失败');
        }
      } catch (error) {
        // 操作失败，恢复状态
        user.status = user.status === 1 ? 0 : 1;
        console.error('切换用户状态失败:', error);
        this.$message.error('操作失败');
      }
    },

    // 新增用户
    handleAddUser() {
      this.isEdit = false;
      this.dialogTitle = '新增用户';
      this.dialogVisible = true;
      // 清空表单
      this.$nextTick(() => {
        this.userForm.password = ''; // 清空密码字段
      });
    },

    // 编辑用户
    handleEdit(user) {
      this.isEdit = true;
      this.dialogTitle = '编辑用户';
      this.currentUserId = user.id;
      this.userForm = { ...user };
      this.userForm.password = ''; // 编辑时不显示密码
      this.dialogVisible = true;
    },

    // 删除用户
    async handleDelete(user) {
      try {
        const response = await deleteUser(user.id);

        if (response.code === 200) {
          this.$message.success('删除用户成功');
          this.loadUserList();
        } else {
          this.$message.error(response.message || '删除用户失败');
        }
      } catch (error) {
        console.error('删除用户失败:', error);
        this.$message.error('删除用户失败');
      }
    },

    // 查看借阅记录
    handleViewBorrow(user) {
      this.$router.push({
        path: '/borrow-management',
        query: {
          userId: user.id,
          userName: user.realName || user.username,
        },
      });
    },

    // 重置密码
    handleResetPassword(user) {
      this.currentUserId = user.id;
      this.resetPasswordVisible = true;
      this.$nextTick(() => {
        this.$refs.resetFormRef.resetFields();
      });
    },

    // 提交用户表单
    async handleSubmit() {
      try {
        await this.$refs.userFormRef.validate();
        this.submitting = true;

        // 检查用户名唯一性（新增时）
        if (!this.isEdit) {
          const uniqueResponse = await checkUsernameUnique(
            this.userForm.username,
          );
          if (uniqueResponse.code === 200 && !uniqueResponse.data) {
            this.$message.error('用户名已存在');
            return;
          }
        }

        const api = this.isEdit ? updateUser : addUser;

        // 构建用户数据
        const userData = { ...this.userForm };

        if (this.isEdit) {
          userData.id = this.currentUserId;
          // 编辑时，如果没有修改密码，则不传递密码字段
          if (!userData.password) {
            delete userData.password;
          }
        }

        const response = await api(userData);

        if (response.code === 200) {
          this.$message.success(this.isEdit ? '更新用户成功' : '新增用户成功');
          this.dialogVisible = false;
          this.loadUserList();
        } else {
          this.$message.error(response.message || '操作失败');
        }
      } catch (error) {
        if (error instanceof Error) {
          this.$message.error('表单验证失败');
        } else {
          console.error('提交用户信息失败:', error);
          this.$message.error('操作失败');
        }
      } finally {
        this.submitting = false;
      }
    },

    // 提交重置密码
    async handleResetPasswordSubmit() {
      try {
        await this.$refs.resetFormRef.validate();

        const userData = {
          id: this.currentUserId,
          password: this.resetForm.newPassword,
        };

        const response = await updateUser(userData);

        if (response.code === 200) {
          this.$message.success('重置密码成功');
          this.resetPasswordVisible = false;
          this.loadUserList();
        } else {
          this.$message.error(response.message || '重置密码失败');
        }
      } catch (error) {
        if (error instanceof Error) {
          this.$message.error('表单验证失败');
        } else {
          console.error('重置密码失败:', error);
          this.$message.error('重置密码失败');
        }
      }
    },

    // 导出数据
    handleExport() {
      this.$message.info('导出功能开发中');
    },

    // 分页大小改变
    handleSizeChange(size) {
      this.pagination.size = size;
      this.pagination.current = 1;
      this.loadUserList();
    },

    // 当前页改变
    handleCurrentChange(current) {
      this.pagination.current = current;
      this.loadUserList();
    },

    // 对话框关闭
    handleDialogClose() {
      this.$refs.userFormRef.resetFields();
      this.currentUserId = null;
      this.userForm = {
        username: '',
        password: '', // 清空密码
        realName: '',
        phone: '',
        email: '',
        role: 0,
        status: 1,
      };
    },

    // 格式化日期
    formatDate(date) {
      if (!date) return '-';
      return new Date(date).toLocaleString('zh-CN');
    },
  },
};
</script>

<style scoped>
.reader-management {
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 15px;
}

.back-button {
  padding: 0;
  color: #606266;
}

.page-header h1 {
  margin: 0;
  color: #303133;
}

.search-card {
  margin-bottom: 20px;
}

.search-form {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.user-avatar {
  flex-shrink: 0;
}

.username {
  font-weight: 500;
}

.pagination-container {
  margin-top: 20px;
  text-align: right;
}

/* 密码提示样式 */
.password-tips {
  font-size: 12px;
  color: #909399;
  margin-top: 5px;
  display: flex;
  align-items: center;
  gap: 4px;
}

.password-tips .el-icon-info {
  color: #409eff;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .search-form {
    flex-direction: column;
  }

  .header-actions {
    margin-top: 10px;
  }

  .page-header {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>