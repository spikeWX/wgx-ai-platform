import { defineConfig } from 'vitepress'

export default defineConfig({
  lang: 'zh-CN',
  title: 'WGX.AI Docs',
  description: '开源项目、AI Agent 工程架构与 WGX.AI 基础设施技术文档。',
  cleanUrls: true,
  sitemap: {
    hostname: 'https://docs.wgx-ai.com',
  },
  themeConfig: {
    search: {
      provider: 'local',
    },
    nav: [
      { text: '文档首页', link: '/' },
      { text: 'DeepSearch Agents', link: '/projects/deepsearch-agents' },
      { text: 'FTTx ODN', link: '/projects/fttx-odn' },
      { text: '域名与隧道基础设施', link: '/infra/wgx-domain-tunnel' },
      { text: '主站', link: 'https://wgx-ai.com' },
    ],
    sidebar: [
      {
        text: '总览',
        items: [
          { text: '文档架构与导航', link: '/guide/overview' },
        ],
      },
      {
        text: '工程与开源项目',
        items: [
          { text: 'DeepSearch Agents', link: '/projects/deepsearch-agents' },
          { text: 'FTTx ODN 自动化设计系统', link: '/projects/fttx-odn' },
          { text: 'Practice-Questions', link: '/projects/practice-questions' },
        ],
      },
      {
        text: '基础设施与运维',
        items: [
          { text: 'WGX.AI 域名、邮件与 Cloudflare Tunnel', link: '/infra/wgx-domain-tunnel' },
        ],
      },
    ],
    socialLinks: [
      { icon: 'github', link: 'https://github.com/spikeWX' },
    ],
    footer: {
      message: 'WGX.AI Open Source & Engineering Documentation',
      copyright: 'Spike Wu (吴官现) · dev@wgx-ai.com',
    },
  },
})
