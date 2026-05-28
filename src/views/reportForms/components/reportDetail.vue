<template>
  <div class="pdf-scroll-container">
    <div class="toc-column">
      <el-button @click="goBack">返回</el-button>
      <el-button style="margin-left: auto !important;" @click="prevPage">上一份</el-button>
      <el-button @click="nextPage">下一份</el-button>
      <el-button @click="downloadPdf">下载</el-button>
    </div>
    <!-- 滚动容器 -->
    <div v-loading="loading" class="scroll-container scrollWarrp" ref="scrollContainer" @scroll="handleScroll">
      <!-- 循环渲染所有已加载的PDF页面 -->
      <pdf class="pdf-page" v-for="page in numPages" :key="page" :src="pdfSrc" :page="page" 
        @page-loaded="onPageLoaded"></pdf>
      <!-- 底部占位元素，确保滚动空间 -->
      <div class="scroll-placeholder"></div>
    </div>
    
    <!-- 页面指示器 -->
    <div class="page-indicator">
      {{ currentPage }} / {{ totalPages }}
    </div>
  </div>
</template>

<script>
import pdf from "vue-pdf"

export default {
  name: "reportDetail",
  components: {pdf},
  props: {
    pdfUrl: {
      type: String, 
      default: "http://1.95.90.168/group-platform/file/download?filename=question/253%20NDM3(N)E-125(M,H)%EF%BC%882024.11.05%EF%BC%89%E5%8F%98%E6%9B%B4CCC%E6%8A%A5%E5%91%8A.pdf"
    }
  },
  data() {
    return {
      loading: false,      // PDF加载状态
      pdfSrc: null,        // PDF加载任务
      numPages: 1,         // 当前已加载的页数
      totalPages: 0,       // PDF总页数
      currentPage: 1,      // 当前浏览的页数
      isScrolling: false,  // 防止滚动事件重复触发
      scrollThreshold: 50   // 滚动触发阈值(像素)
    }
  },
  mounted() {
    this.loadPdf()
  },
  methods: {
    goBack() {
      this.$router.go(-1)
    },
    async loadPdf() {
      this.loading = true
      // 创建加载任务[citation:3][citation:5]
      this.pdfSrc = pdf.createLoadingTask(this.pdfUrl)
      
      try {
        const pdfDoc = await this.pdfSrc.promise
        console.log("PDF加载成功", pdfDoc)
        this.totalPages = pdfDoc.numPages
        this.loading = false
      } catch (error) {
        console.error("PDF加载失败:", error)
        this.loading = false
      }
    },
    handleScroll() {
      if (this.isScrolling) {
        return 
      }
      this.isScrolling = true
      const container = this.$refs.scrollContainer
      
      // 检查是否滚动到底部
      const isAtBottom = container.scrollHeight - container.scrollTop - container.clientHeight <= this.scrollThreshold

      if (isAtBottom && this.numPages < this.totalPages) {
        this.loadNextPage()
      }
      
      // 更新当前页指示
      this.updateCurrentPage(container)
      
      setTimeout(() => {
        this.isScrolling = false
      }, 100)
    },
    loadNextPage() {
      if (this.numPages < this.totalPages) {
        this.numPages++
        // 滚动调整，避免连续触发[citation:2]
        this.$nextTick(() => {
          this.$refs.scrollContainer.scrollTop += 20
        })
      }
    },
    updateCurrentPage(container) {
      // 简化实现：根据滚动位置估算当前页
      const scrollPercentage = container.scrollTop / (container.scrollHeight - container.clientHeight)
      this.currentPage = Math.min(
        this.totalPages,
        Math.max(1, Math.round(scrollPercentage * this.totalPages))
      )
    },
    onPageLoaded() {
      // 可以在这里添加页面加载完成后的处理逻辑
    },
    // 下载 PDF
    downloadPdf() {
      const a = document.createElement("a")
      a.href = this.pdfUrl
      a.download = "report.pdf"
      a.click()
    }
  }
}
</script>

<style scoped>
.pdf-scroll-container {
  width: 100%;
  height: 100%;
  border-radius: 24px;
  padding: 24px;
  background: var(--background1stLvContainer);
  display: flex;
  flex-direction: column;
}
.toc-column {
  display: flex;
  width: 100%;
  margin-bottom: 24px;
}
.scroll-container {
  flex: 1;
  overflow-y: auto;box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.pdf-page {
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.scroll-placeholder {
  height: 40px;
  visibility: hidden;
}

.page-indicator {
  position: fixed;
  bottom: 40px;
  right: 30px;
  background: rgba(0, 0, 0, 0.7);
  color: white;
  padding: 8px 16px;
  border-radius: 20px;
  font-size: 14px;
}
</style>
