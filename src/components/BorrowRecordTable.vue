<template>
  <div class="borrow-record-table">
    <el-table
      :data="tableData"
      style="width: 100%"
    >
      <el-table-column
        prop="bookName"
        label="图书名称"
      />
      <el-table-column
        prop="borrowDate"
        label="借阅日期"
      />
      <el-table-column
        prop="dueDate"
        label="应还日期"
      />
      <el-table-column
        prop="status"
        label="状态"
      >
        <template #default="scope">
          <el-tag :type="getStatusType(scope.row.status)">
            {{ getStatusText(scope.row.status) }}
          </el-tag>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script>
export default {
  name: 'BorrowRecordTable',
  props: {
    tableData: {
      type: Array,
      default: () => []
    }
  },
  methods: {
    getStatusType(status) {
      const statusMap = {
        0: 'primary',   // 借阅中
        1: 'success',   // 已归还
        2: 'danger'     // 逾期
      };
      return statusMap[status] || 'info';
    },
    getStatusText(status) {
      const statusText = {
        0: '借阅中',
        1: '已归还',
        2: '逾期'
      };
      return statusText[status] || '未知';
    }
  }
}
</script>