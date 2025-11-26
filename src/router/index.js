import Vue from 'vue';
import VueRouter from 'vue-router';

Vue.use(VueRouter);

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue'),
    meta: {
      title: '登录',
      guest: true,
    },
  },
  {
    path: '/',
    name: 'Home',
    component: () => import('@/views/Home.vue'),
    meta: {
      title: '首页',
      requiresAuth: true,
    },
  },
  {
    path: '/books/search',
    name: 'BookSearch',
    component: () => import('@/views/books/BookSearch.vue'),
    meta: {
      title: '图书检索',
      requiresAuth: true,
    },
  },
  {
    path: '/borrow-management',
    name: 'BorrowManagement',
    component: () => import('@/views/borrow/BorrowManagement.vue'),
    meta: {
      title: '借阅管理',
      requiresAuth: true,
    },
  },
  {
    path: '/books/add',
    name: 'BookAdd',
    component: () => import('@/views/books/BookAdd.vue'),
    meta: {
      title: '图书入库',
      requiresAuth: true,
      requiresAdmin: true, // 需要管理员权限
    },
  },
  {
    path: '/readers/manage',
    name: 'ReaderManagement',
    component: () => import('@/views/readers/ReaderManagement.vue'), // 修正路径
    meta: {
      title: '读者管理',
      requiresAuth: true,
      requiresAdmin: true,
    },
  },
  {
    path: '/books/manage',
    name: 'BookManage',
    component: () => import('@/views/books/BookManage.vue'),
    meta: {
      title: '图书管理',
      requiresAuth: true,
      requiresAdmin: true,
    },
  },
  {
    path: '/books/:id',
    name: 'BookDetail',
    component: () => import('@/views/books/BookDetail.vue'),
    meta: { requiresAuth: true, title: '图书详情' },
  },
  {
    path: '/profile',
    name: 'Profile',
    component: () => import('@/views/user/Profile.vue'),
    meta: {
      title: '个人中心',
      requiresAuth: true,
    },
  },
  {
    path: '*',
    redirect: '/',
  },
];

const router = new VueRouter({
  mode: 'history',
  base: process.env.BASE_URL,
  routes,
});

// 路由守卫
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token');

  console.log('路由守卫检查:', {
    from: from.path,
    to: to.path,
    token: !!token,
    requiresAuth: to.meta.requiresAuth,
    isGuestPage: to.meta.guest,
  });

  // 设置页面标题
  if (to.meta.title) {
    document.title = `${to.meta.title} - 图书馆管理系统`;
  }

  // 检查是否需要登录
  if (to.meta.requiresAuth) {
    if (!token) {
      console.log('需要认证，但未登录，重定向到登录页');
      // 修复：避免循环重定向
      if (to.path !== '/login') {
        next({
          path: '/login',
          query: { redirect: to.fullPath },
        });
      } else {
        next();
      }
      return;
    }
  }

  // 已登录用户访问guest页面时重定向到首页
  if (to.meta.guest && token) {
    console.log('已登录用户访问guest页面，重定向到首页');
    // 修复：避免循环重定向
    if (to.path !== '/') {
      next('/');
    } else {
      next();
    }
    return;
  }

  console.log('允许导航到:', to.path);
  next();
});

export default router;
