<!-- src/components/ActionCard.vue -->
<template>
  <el-card
    class="action-card"
    shadow="hover"
    @click="$emit('click')"
  >
    <div class="action-content">
      <div
        class="action-icon"
        :style="{ color }"
      >
        <i :class="action.icon" />
      </div>
      <div class="action-name">
        {{ action.name }}
      </div>
    </div>
  </el-card>
</template>

<script>
export default {
  name: 'ActionCard',
  props: {
    action: Object
  },
  emits: ['click']
}
</script>

<style scoped>
.action-card {
  cursor: pointer;
  text-align: center;
  transition: all 0.3s;
}

.action-card:hover {
  transform: translateY(-4px);
}

.action-content {
  padding: 20px 0;
}

.action-icon {
  font-size: 48px;
  margin-bottom: 12px;
}

.action-name {
  font-size: 16px;
  color: #606266;
  font-weight: 500;
}
</style>