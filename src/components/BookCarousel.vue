<template>
  <div class="book-carousel">
    <el-carousel
      :interval="4000"
      type="card"
      height="200px"
    >
      <el-carousel-item
        v-for="book in books"
        :key="book.id"
      >
        <div class="carousel-item">
          <h3>{{ book.title }}</h3>
          <p>{{ book.author }}</p>
        </div>
      </el-carousel-item>
    </el-carousel>
  </div>
</template>

<script>
export default {
  name: 'BookCarousel',
  props: {
    books: {
      type: Array,
      default: () => []
    }
  }
}
</script>

<style scoped>
.carousel-item {
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 8px;
}
</style>