<template>
  <el-card class="book-card">
    <div class="book-image">
      <img
        :src="book.cover || defaultCover"
        alt="图书封面"
      >
    </div>
    <div class="book-info">
      <h3>{{ book.title }}</h3>
      <p>作者: {{ book.author }}</p>
      <p>库存: {{ book.stock }}</p>
      <el-button 
        type="primary" 
        size="small"
        :disabled="book.stock <= 0"
        @click="$emit('borrow', book.id)"
      >
        {{ book.stock > 0 ? '借阅' : '无库存' }}
      </el-button>
    </div>
  </el-card>
</template>

<script>
export default {
  name: 'BookCard',
  props: {
    book: {
      type: Object,
      required: true
    }
  },
  data() {
    return {
      defaultCover: require('@/assets/images/default-book-cover.png')
    }
  }
}
</script>

<style scoped>
.book-card {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.book-image {
  height: 180px;
  display: flex;
  justify-content: center;
  align-items: center;
  overflow: hidden;
}

.book-image img {
  max-height: 100%;
  max-width: 100%;
}

.book-info {
  margin-top: 10px;
}

.book-info h3 {
  margin: 0 0 10px 0;
  font-size: 16px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>