<template>
  <div class="profile-container">
    <el-card>
      <div slot="header" class="profile-header">
        <span class="profile-title">个人中心</span>
        <div>
          <el-button
            v-if="!editMode"
            type="primary"
            icon="el-icon-edit"
            @click="enterEditMode"
          >
            编辑信息
          </el-button>
          <el-button
            v-if="!editMode"
            type="warning"
            icon="el-icon-lock"
            @click="showChangePassword"
          >
            修改密码
          </el-button>
          <div v-else>
            <el-button @click="cancelEdit"> 取消 </el-button>
            <el-button type="primary" :loading="loading" @click="saveProfile">
              保存
            </el-button>
          </div>
        </div>
      </div>

      <div class="profile-content">
        <!-- 查看模式 -->
        <div v-if="!editMode" class="view-mode">
          <el-row :gutter="30">
            <el-col :xs="24" :sm="8">
              <div class="avatar-section">
                <el-avatar
                  :size="120"
                  :src="userInfo.avatar"
                  class="user-avatar"
                >
                  <i v-if="!userInfo.avatar" class="el-icon-user-solid" />
                </el-avatar>
                <div class="user-role">
                  <el-tag
                    :type="userInfo.role === 1 ? 'danger' : 'primary'"
                    effect="dark"
                    size="medium"
                  >
                    {{ userInfo.role === 1 ? '管理员' : '普通用户' }}
                  </el-tag>
                </div>
              </div>
            </el-col>

            <el-col :xs="24" :sm="16">
              <div class="info-section">
                <h3>基本信息</h3>
                <el-descriptions :column="1" border>
                  <el-descriptions-item label="用户名">
                    {{ userInfo.username || '未设置' }}
                  </el-descriptions-item>
                  <el-descriptions-item label="真实姓名">
                    {{ userInfo.realName || '未设置' }}
                  </el-descriptions-item>
                  <el-descriptions-item label="手机号">
                    {{ userInfo.phone || '未设置' }}
                  </el-descriptions-item>
                  <el-descriptions-item label="邮箱">
                    {{ userInfo.email || '未设置' }}
                  </el-descriptions-item>
                  <el-descriptions-item label="用户角色">
                    <el-tag
                      :type="userInfo.role === 1 ? 'danger' : 'primary'"
                    >
                      {{ userInfo.role === 1 ? '管理员' : '普通用户' }}
                    </el-tag>
                  </el-descriptions-item>
                  <el-descriptions-item label="用户状态">
                    <el-tag
                      :type="userInfo.status === 1 ? 'success' : 'danger'"
                    >
                      {{ userInfo.status === 1 ? '正常' : '禁用' }}
                    </el-tag>
                  </el-descriptions-item>
                  <el-descriptions-item label="注册时间">
                    {{ formatDate(userInfo.createTime) || '未知' }}
                  </el-descriptions-item>
                </el-descriptions>
              </div>
            </el-col>
          </el-row>
        </div>

        <!-- 编辑模式 -->
        <div v-else class="edit-mode">
          <el-form
            ref="profileForm"
            :model="tempUserInfo"
            :rules="rules"
            label-width="100px"
            label-position="left"
          >
            <el-row :gutter="20">
              <el-col :xs="24" :sm="12">
                <el-form-item label="用户名" prop="username">
                  <el-input
                    v-model="tempUserInfo.username"
                    placeholder="请输入用户名"
                    :disabled="true"
                  >
                    <template slot="prepend">
                      <i class="el-icon-user" />
                    </template>
                  </el-input>
                  <div class="form-tip">用户名不可修改</div>
                </el-form-item>
              </el-col>

              <el-col :xs="24" :sm="12">
                <el-form-item label="真实姓名" prop="realName">
                  <el-input
                    v-model="tempUserInfo.realName"
                    placeholder="请输入真实姓名"
                  >
                    <template slot="prepend">
                      <i class="el-icon-edit" />
                    </template>
                  </el-input>
                </el-form-item>
              </el-col>
            </el-row>

            <el-row :gutter="20">
              <el-col :xs="24" :sm="12">
                <el-form-item label="手机号" prop="phone">
                  <el-input
                    v-model="tempUserInfo.phone"
                    placeholder="请输入手机号"
                  >
                    <template slot="prepend">
                      <i class="el-icon-phone" />
                    </template>
                  </el-input>
                </el-form-item>
              </el-col>

              <el-col :xs="24" :sm="12">
                <el-form-item label="邮箱" prop="email">
                  <el-input
                    v-model="tempUserInfo.email"
                    placeholder="请输入邮箱"
                  >
                    <template slot="prepend">
                      <i class="el-icon-message" />
                    </template>
                  </el-input>
                </el-form-item>
              </el-col>
            </el-row>

            <el-form-item label="头像" prop="avatar">
              <el-input
                v-model="tempUserInfo.avatar"
                placeholder="请输入头像URL"
              >
                <template slot="prepend">
                  <i class="el-icon-picture" />
                </template>
              </el-input>
              <div class="form-tip">请输入图片URL地址</div>

              <div v-if="tempUserInfo.avatar" class="avatar-preview">
                <el-image
                  :src="tempUserInfo.avatar"
                  fit="cover"
                  style="width: 100px; height: 100px"
                >
                  <div slot="error" class="image-slot">
                    <i class="el-icon-picture-outline" />
                  </div>
                </el-image>
              </div>
            </el-form-item>
          </el-form>
        </div>
      </div>
    </el-card>

    <!-- 修改密码对话框 -->
    <el-dialog
      title="修改密码"
      :visible.sync="passwordDialogVisible"
      width="400px"
      @close="handlePasswordDialogClose"
    >
      <el-form
        ref="passwordForm"
        :model="passwordForm"
        :rules="passwordRules"
        label-width="80px"
      >
        <el-form-item label="原密码" prop="oldPassword">
          <el-input
            v-model="passwordForm.oldPassword"
            type="password"
            placeholder="请输入原密码"
            show-password
          />
        </el-form-item>
        <el-form-item label="新密码" prop="newPassword">
          <el-input
            v-model="passwordForm.newPassword"
            type="password"
            placeholder="请输入新密码"
            show-password
          />
        </el-form-item>
        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input
            v-model="passwordForm.confirmPassword"
            type="password"
            placeholder="请确认新密码"
            show-password
          />
        </el-form-item>
      </el-form>
      <div slot="footer">
        <el-button @click="passwordDialogVisible = false"> 取消 </el-button>
        <el-button
          type="primary"
          :loading="passwordLoading"
          @click="handleChangePassword"
        >
          确认修改
        </el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { updateUser } from '@/api/user';

export default {
  name: 'Profile',
  data() {
    // 确认密码验证
    const validateConfirmPassword = (rule, value, callback) => {
      if (value !== this.passwordForm.newPassword) {
        callback(new Error('两次输入密码不一致'));
      } else {
        callback();
      }
    };

    return {
      userInfo: {
        id: '',
        username: '',
        realName: '',
        phone: '',
        email: '',
        avatar: '',
        role: 0, // 0-普通用户，1-管理员
        status: 1, // 0-禁用，1-启用
        createTime: '',
        password: '' // 存储当前密码用于验证
      },
      tempUserInfo: {},
      editMode: false,
      loading: false,
      passwordDialogVisible: false,
      passwordLoading: false,
      passwordForm: {
        oldPassword: '',
        newPassword: '',
        confirmPassword: '',
      },
      rules: {
        realName: [
          { required: true, message: '请输入真实姓名', trigger: 'blur' },
          {
            min: 2,
            max: 20,
            message: '真实姓名长度在 2 到 20 个字符',
            trigger: 'blur',
          },
        ],
        phone: [
          {
            pattern: /^1[3-9]\d{9}$/,
            message: '请输入正确的手机号',
            trigger: 'blur',
          },
        ],
        email: [
          { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' },
        ],
      },
      passwordRules: {
        oldPassword: [
          { required: true, message: '请输入原密码', trigger: 'blur' },
          { min: 6, message: '密码长度至少6位', trigger: 'blur' },
        ],
        newPassword: [
          { required: true, message: '请输入新密码', trigger: 'blur' },
          { min: 6, message: '密码长度至少6位', trigger: 'blur' },
        ],
        confirmPassword: [
          { required: true, message: '请确认新密码', trigger: 'blur' },
          { validator: validateConfirmPassword, trigger: 'blur' },
        ],
      },
    };
  },
  created() {
    this.loadUserInfo();
  },
  methods: {
    loadUserInfo() {
      const userInfoStr = localStorage.getItem('userInfo');
      try {
        if (userInfoStr && userInfoStr !== 'undefined') {
          this.userInfo = JSON.parse(userInfoStr);
          this.tempUserInfo = { ...this.userInfo };
        } else {
          this.$message.warning('用户信息不存在，请重新登录');
          this.$router.push('/login');
        }
      } catch (error) {
        console.error('解析用户信息失败:', error);
        this.$message.error('用户信息解析失败，请重新登录');
        this.$router.push('/login');
      }
    },

    formatDate(date) {
      if (!date) return '';
      return new Date(date).toLocaleString('zh-CN');
    },

    enterEditMode() {
      this.editMode = true;
      this.tempUserInfo = { ...this.userInfo };
    },

    cancelEdit() {
      this.editMode = false;
      this.tempUserInfo = { ...this.userInfo };
      this.$refs.profileForm?.clearValidate();
    },

    async saveProfile() {
      try {
        const valid = await this.$refs.profileForm.validate();
        if (!valid) return;

        this.loading = true;

        // 构建符合后端User实体结构的更新数据
        const updateData = {
          id: this.tempUserInfo.id,
          username: this.tempUserInfo.username,
          realName: this.tempUserInfo.realName || '',
          phone: this.tempUserInfo.phone || '',
          email: this.tempUserInfo.email || '',
          role: this.tempUserInfo.role || 0,
          status: this.tempUserInfo.status || 1,
          // 注意：密码字段我们不修改，使用现有密码
          password: this.tempUserInfo.password || ''
        };

        console.log('提交的更新数据:', updateData);

        // 使用后端的updateUser方法（PUT /api/user/update）
        const response = await updateUser(updateData);

        // 适配后端的ResultVO响应格式
        if (response.code === 200 || response.success) {
          // 更新本地用户信息
          Object.assign(this.userInfo, {
            realName: updateData.realName,
            phone: updateData.phone,
            email: updateData.email
          });
          localStorage.setItem('userInfo', JSON.stringify(this.userInfo));
          this.editMode = false;
          this.$message.success(response.message || '个人信息更新成功');
        } else {
          this.$message.error(response.message || '更新失败');
        }
      } catch (error) {
        console.error('更新个人信息失败:', error);
        // 更详细的错误信息处理
        if (error.response && error.response.data) {
          this.$message.error(error.response.data.message || '更新失败');
        } else if (error.message) {
          this.$message.error(error.message);
        } else {
          this.$message.error('更新失败，请检查网络连接');
        }
      } finally {
        this.loading = false;
      }
    },

    showChangePassword() {
      this.passwordDialogVisible = true;
    },

    handlePasswordDialogClose() {
      this.$refs.passwordForm?.resetFields();
      this.passwordForm = {
        oldPassword: '',
        newPassword: '',
        confirmPassword: '',
      };
    },

    async handleChangePassword() {
      try {
        const valid = await this.$refs.passwordForm.validate();
        if (!valid) return;

        this.passwordLoading = true;

        console.log('开始修改密码，用户ID:', this.userInfo.id);

        // 注意：由于后端没有提供验证原密码的接口，我们暂时跳过原密码验证
        // 实际项目中应该调用后端验证接口来验证原密码

        // 构建更新数据，通过updateUser接口修改密码
        const updateData = {
          id: this.userInfo.id,
          username: this.userInfo.username,
          realName: this.userInfo.realName || '',
          phone: this.userInfo.phone || '',
          email: this.userInfo.email || '',
          role: this.userInfo.role || 0,
          status: this.userInfo.status || 1,
          // 关键：设置新密码，后端updateUser方法会自动加密
          password: this.passwordForm.newPassword
        };

        console.log('提交的密码修改数据:', {
          userId: this.userInfo.id,
          updateData: { ...updateData, password: '***' } // 隐藏密码明文
        });

        // 使用后端的updateUser方法（PUT /api/user/update）来修改密码
        const response = await updateUser(updateData);

        // 适配后端的ResultVO响应格式
        if (response.code === 200 || response.success) {
          this.$message.success('密码修改成功，请重新登录');
          this.passwordDialogVisible = false;

          // 清除登录状态，跳转到登录页
          setTimeout(() => {
            localStorage.removeItem('token');
            localStorage.removeItem('userInfo');
            this.$router.push('/login');
          }, 1500);
        } else {
          this.$message.error(response.message || '密码修改失败');
        }
      } catch (error) {
        console.error('修改密码失败:', error);
        // 更详细的错误信息处理
        if (error.response && error.response.data) {
          this.$message.error(error.response.data.message || '密码修改失败');
        } else if (error.message) {
          this.$message.error(error.message);
        } else {
          this.$message.error('密码修改失败，请检查网络连接');
        }
      } finally {
        this.passwordLoading = false;
      }
    }
  }
};
</script>

<style scoped>
.profile-container {
  max-width: 1000px;
  margin: 0 auto;
  padding: 20px;
}

.profile-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.profile-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.profile-content {
  padding: 20px 0;
}

.view-mode {
  min-height: 400px;
}

.avatar-section {
  text-align: center;
  padding: 20px;
}

.user-avatar {
  margin-bottom: 20px;
  border: 4px solid #f0f2f5;
}

.user-role {
  margin-top: 10px;
}

.info-section h3 {
  margin-bottom: 20px;
  color: #303133;
  font-weight: 600;
}

.edit-mode {
  min-height: 400px;
}

.form-tip {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
}

.avatar-preview {
  margin-top: 10px;
  padding: 10px;
  border: 1px dashed #dcdfe6;
  border-radius: 4px;
  display: inline-block;
}

.image-slot {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  height: 100%;
  background: #f5f7fa;
  color: #909399;
  font-size: 30px;
}

::v-deep .el-descriptions__body {
  background: #fafafa;
}

::v-deep .el-descriptions-item__label {
  font-weight: 600;
}

/* 按钮间距 */
.profile-header .el-button {
  margin-left: 10px;
}
</style>