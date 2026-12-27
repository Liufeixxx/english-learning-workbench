/**
 * 云端公开配置示例（无密钥，可随仓库公开）
 *
 * 使用方法：
 *   1. 复制本文件为 config.js：cp config.example.js config.js
 *   2. 在自己的 WorkBuddy 云服务中激活环境，取得 publicConfig 的三个公开值
 *   3. 填入下方三项，刷新页面即可启用云端同步与 AI 陪练
 *   4. config.js 已加入 .gitignore，不会被提交到仓库
 *
 * 不填也能用：页面自动进入离线模式，单词 / 课文 / 习题 / 跟读 / 手写知识库
 * 均可正常使用，数据暂存浏览器 localStorage，但不会跨设备同步、无 AI 陪练。
 */
window.__WB_PUBLIC_CONFIG__ = {
  endpoint: "https://YOUR_APP.app.workbuddy.host",
  oauthRelayBaseUrl: "https://www.workbuddy.cn/v2/as/genie-baas/oauth",
  publishableKey: "YOUR_PUBLISHABLE_KEY"
};
