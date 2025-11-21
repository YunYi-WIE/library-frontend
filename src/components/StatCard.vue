<!-- src/components/StatCard.vue -->
<template>
  <el-card
    class="stat-card"
    :style="{ borderLeft: `4px solid ${color}` }"
  >
    <div class="stat-content">
      <div
        class="stat-icon"
        :style="{ color }"
      >
        <i :class="icon" />
      </div>
      <div class="stat-info">
        <div class="stat-value">
          {{ value }}
        </div>
        <div class="stat-title">
          {{ title }}
        </div>
      </div>
    </div>
  </el-card>
</template>

<script>
export default {
  name: 'StatCard',
  props: {
    title: String,
    value: [String, Number],
    icon: String,
    color: String
  }
}
</script>

<style scoped>
.stat-card {
  margin-bottom: 0;
}

.stat-content {
  display: flex;
  align-items: center;
  padding: 8px 0;
}

.stat-icon {
  font-size: 48px;
  margin-right: 16px;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 32px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 4px;
}

.stat-title {
  font-size: 14px;
  color: #909399;
}
</style>