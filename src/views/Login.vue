<template>
  <div class="login-container">
    <div class="login-form">
      <el-card class="login-card">
        <div slot="header" class="login-header">
          <h2>图书馆管理系统</h2>
          <p>请登录您的账户</p>
        </div>

        <el-form
          ref="loginForm"
          :model="loginForm"
          :rules="loginRules"
          size="large"
          @submit.native.prevent="handleLogin"
        >
          <el-form-item prop="username">
            <el-input
              v-model="loginForm.username"
              placeholder="请输入用户名"
              prefix-icon="el-icon-user"
              clearable
            />
          </el-form-item>

          <el-form-item prop="password">
            <el-input
              v-model="loginForm.password"
              type="password"
              placeholder="请输入密码"
              prefix-icon="el-icon-lock"
              clearable
              show-password
            />
          </el-form-item>

          <el-form-item>
            <el-button
              type="primary"
              style="width: 100%"
              size="large"
              :loading="loading"
              @click="handleLogin"
            >
              {{ loading ? '登录中...' : '登录' }}
            </el-button>
          </el-form-item>
        </el-form>

        <div class="login-footer">
          <el-button type="text" @click="showRegister = true">
            还没有账户？立即注册
          </el-button>
        </div>
      </el-card>
    </div>

    <!-- 注册对话框 -->
    <el-dialog
      title="用户注册"
      :visible.sync="showRegister"
      width="400px"
      :before-close="handleCloseRegister"
    >
      <el-form
        ref="registerForm"
        :model="registerForm"
        :rules="registerRules"
        size="large"
      >
        <el-form-item prop="username">
          <el-input
            v-model="registerForm.username"
            placeholder="请输入用户名"
            prefix-icon="el-icon-user"
            clearable
          />
        </el-form-item>

        <el-form-item prop="password">
          <el-input
            v-model="registerForm.password"
            type="password"
            placeholder="请输入密码"
            prefix-icon="el-icon-lock"
            clearable
            show-password
          />
        </el-form-item>

        <el-form-item prop="confirmPassword">
          <el-input
            v-model="registerForm.confirmPassword"
            type="password"
            placeholder="请确认密码"
            prefix-icon="el-icon-lock"
            clearable
            show-password
          />
        </el-form-item>

        <el-form-item prop="realName">
          <el-input
            v-model="registerForm.realName"
            placeholder="请输入真实姓名"
            prefix-icon="el-icon-edit"
            clearable
          />
        </el-form-item>

        <el-form-item prop="phone">
          <el-input
            v-model="registerForm.phone"
            placeholder="请输入手机号"
            prefix-icon="el-icon-phone"
            clearable
          />
        </el-form-item>

        <el-form-item prop="email">
          <el-input
            v-model="registerForm.email"
            placeholder="请输入邮箱"
            prefix-icon="el-icon-message"
            clearable
          />
        </el-form-item>
      </el-form>

      <div slot="footer">
        <el-button @click="handleCloseRegister"> 取消 </el-button>
        <el-button
          type="primary"
          :loading="registerLoading"
          @click="handleRegister"
        >
          {{ registerLoading ? '注册中...' : '注册' }}
        </el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { login, register } from '@/api/user';

export default {
  name: 'Login',
  data() {
    const validatePassword = (rule, value, callback) => {
      if (value !== this.registerForm.password) {
        callback(new Error('两次输入密码不一致'));
      } else {
        callback();
      }
    };

    return {
      loading: false,
      showRegister: false,
      registerLoading: false,
      loginForm: {
        username: '',
        password: '',
      },
      registerForm: {
        username: '',
        password: '',
        confirmPassword: '',
        realName: '',
        phone: '',
        email: '',
      },
      loginRules: {
        username: [
          { required: true, message: '请输入用户名', trigger: 'blur' },
          {
            min: 3,
            max: 20,
            message: '用户名长度在 3 到 20 个字符',
            trigger: 'blur',
          },
        ],
        password: [
          { required: true, message: '请输入密码', trigger: 'blur' },
          {
            min: 6,
            max: 20,
            message: '密码长度在 6 到 20 个字符',
            trigger: 'blur',
          },
        ],
      },
      registerRules: {
        username: [
          { required: true, message: '请输入用户名', trigger: 'blur' },
          {
            min: 3,
            max: 20,
            message: '用户名长度在 3 到 20 个字符',
            trigger: 'blur',
          },
        ],
        password: [
          { required: true, message: '请输入密码', trigger: 'blur' },
          {
            min: 6,
            max: 20,
            message: '密码长度在 6 到 20 个字符',
            trigger: 'blur',
          },
        ],
        confirmPassword: [
          { required: true, message: '请确认密码', trigger: 'blur' },
          { validator: validatePassword, trigger: 'blur' },
        ],
        realName: [
          { required: true, message: '请输入真实姓名', trigger: 'blur' },
        ],
        phone: [
          { required: true, message: '请输入手机号', trigger: 'blur' },
          {
            pattern: /^1[3-9]\d{9}$/,
            message: '请输入正确的手机号',
            trigger: 'blur',
          },
        ],
        email: [
          { required: true, message: '请输入邮箱', trigger: 'blur' },
          { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' },
        ],
      },
    };
  },

  mounted() {
    this.checkLoginStatus();
  },

  methods: {
    checkLoginStatus() {
      const token = localStorage.getItem('token');
      if (token) {
        this.$router.push('/');
      }
    },

    async handleLogin() {
      try {
        const valid = await this.$refs.loginForm.validate();
        if (!valid) return;

        this.loading = true;
        console.log('开始登录请求...');

        const response = await login(this.loginForm);
        console.log('登录响应:', response);

        if (response && response.code === 200) {
          const userData = response.data;
          console.log('登录成功数据:', userData);

          if (userData.token) {
            localStorage.setItem('token', userData.token);
            console.log('Token已保存:', userData.token);
          }

          if (userData.user) {
            localStorage.setItem('userInfo', JSON.stringify(userData.user));
            console.log('用户信息已保存:', userData.user);

            // 同步到Vuex store
            if (this.$store) {
              try {
                this.$store.commit('user/SET_USER_INFO', userData.user);
                this.$store.commit('user/SET_TOKEN', userData.token);
                console.log('✅ 用户信息已同步到Vuex');
              } catch (error) {
                console.warn('Vuex同步失败，使用fallback方案:', error);
              }
            }
          }

          this.$message.success('登录成功！');

          const redirect = this.$route.query.redirect || '/';
          console.log('跳转到:', redirect);

          // 添加延迟确保状态同步完成
          setTimeout(() => {
            this.$router.push(redirect);
          }, 100);
        } else {
          // 直接使用后端返回的错误消息
          const errorMessage = response?.message || '登录失败';
          console.error('登录失败:', errorMessage);
          this.$message.error(errorMessage);
        }
      } catch (error) {
        // 只在catch块中处理非业务错误
        if (error.message && !error.message.includes('用户名或密码错误')) {
          console.error('登录异常:', error);
          this.$message.error('登录失败，请检查网络连接');
        }
        // 如果是"用户名或密码错误"，已经在else块中处理了，这里不再重复显示
      } finally {
        this.loading = false;
      }
    },

    async handleRegister() {
      try {
        const valid = await this.$refs.registerForm.validate();
        if (!valid) return;

        this.registerLoading = true;

        console.log('🚀 发起注册请求:', this.registerForm);
        const response = await register(this.registerForm);
        console.log('✅ 注册响应:', response);

        // 适配后端响应格式
        if (response && (response.code === 200 || response.success)) {
          this.$message.success(response.message || '注册成功！');
          this.showRegister = false;
          this.resetRegisterForm();

          // 注册成功后跳转到登录页面
          this.redirectToLogin();
        } else {
          this.$message.error(response?.message || '注册失败');
        }
      } catch (error) {
        console.error('❌ 注册失败:', error);
        // 更详细的错误信息
        if (error.response && error.response.data) {
          this.$message.error(error.response.data.message || '注册失败');
        } else if (error.message) {
          this.$message.error(error.message);
        } else {
          this.$message.error('注册失败，请检查网络连接');
        }
      } finally {
        this.registerLoading = false;
      }
    },

    // 跳转到登录页面
    redirectToLogin() {

      // 清空当前登录表单
      this.loginForm.username = '';
      this.loginForm.password = '';

      // 可选：将注册的用户名填充到登录表单，方便用户登录
      this.loginForm.username = this.registerForm.username;

      // 关闭注册对话框后，让用户直接在登录页面操作
      console.log('注册成功，请用户登录');

      // 如果需要跳转到登录页，可以取消注释下面的代码
      // this.$router.push('/login');
    },

    handleCloseRegister() {
      this.showRegister = false;
      this.resetRegisterForm();
    },

    resetRegisterForm() {
      this.$refs.registerForm?.resetFields();
    },
  },
};
</script>

<style scoped>
.login-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.login-form {
  width: 100%;
  max-width: 400px;
}

.login-card {
  border-radius: 10px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
}

.login-header {
  text-align: center;
  margin-bottom: 20px;
}

.login-header h2 {
  color: #303133;
  margin-bottom: 10px;
  font-size: 24px;
}

.login-header p {
  color: #909399;
  margin: 0;
}

.login-footer {
  text-align: center;
  margin-top: 20px;
  border-top: 1px solid #ebeef5;
  padding-top: 20px;
}

::v-deep .el-dialog__header {
  border-bottom: 1px solid #ebeef5;
  padding-bottom: 15px;
}

::v-deep .el-dialog__body {
  padding: 20px;
}
</style>
