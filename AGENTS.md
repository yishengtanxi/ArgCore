<!-- RDFZ lesson integration -->
# 构思台宿主接入说明

保留 shared 静态模式，schoolData=true、bridge=false、useRuntime=false。唯一教学入口为 argument-workshop/index.html，引用 src/main.jsx，因此需要构建。根 package.json 的 build 脚本直接调用 Vite；vite.config.js 指定 argument-workshop 为源码根，输出 workshop-dist。发布该目录的构建产物，不发布源码、说明或截图。资源基址取平台提供的 NEXT_PUBLIC_BASE_PATH，并补齐末尾斜杠；独立构建缺省使用相对基址。

## 原有行为与导航

入口依次加载样式、课程配置、本地规则引擎，并通过 React 挂载后动态加载 assets/app.js。新增身份模块不阻塞这条初始化链。构思台的聊天、归类、汇总、检查与导出均在浏览器内执行，不调用真实模型。草稿和构思仍使用原有 localStorage 键，仅为本机记录，未同步至平台，也未增加学生数据接口。

管理员总览是原有公开的只读设计说明，不属于教师权限页面；保留其现有行为，不新增教师界面。首页、管理员总览及返回首页使用同一文档的 hash 路由，普通入口和教师挂载入口都保留原路径，无需子页跳转修补。导出通过 Blob 下载，无附属页面或动态数据文件依赖。

## 预留主动登录入口

argument-workshop/src/lesson-identity.js 已由真实前端入口导入并打包。模块在注册消息监听后，异步读取当前课件挂载根下的 _identity；挂载根没有尾斜杠时按目录解析，显式 HTML 入口则按文件所在目录解析，保留教师挂载前缀。

模块提供 requestLogin、getIdentity、refreshIdentity。未来仅在用户主动点击登录、切换身份或触发需要身份的业务时调用，例如在 src 下的业务模块中：

```js
import { getIdentity, refreshIdentity, requestLogin } from './lesson-identity.js';

async function onProtectedAction() {
  const identity = await refreshIdentity();
  if (!identity.confirmed || !identity.student) {
    requestLogin();
    return;
  }
  // 在这里调用未来新增的受保护业务接口。
}

const currentIdentity = getIdentity();
```

requestLogin 在当前 frameElement 派发 rdfz:lesson-identity，单次调用只派发一次。当前教学没有身份业务，因此不添加登录按钮，也不在加载、保存本机记录或收到身份消息时调用它。

宿主快照必须来自同源 window.parent；按身份字段值去重，切换和退出立即替换缓存并取消旧读取，版本号防止迟到响应覆盖新身份。身份消息不会刷新 iframe、重置构思或打开登录框。关闭登录框、身份接口不可用或匿名访问均不影响原有交互。快照只用于前端状态，未来按身份提交、读取学生数据或教师操作必须由服务端逐请求校验 context.student、context.teacher 及 dataScope，不能以浏览器缓存授权。当前没有需要按身份清理的服务端数据缓存；原有本机草稿保持原行为。

## 预留模型函数

integration/model-example.js 是独立服务端示例，当前前端不导入、不打包、不发布，也不执行。它导出 completeLessonText(runtimeServices, messages, options)，调用契约中的 chatCompletion 并返回结果的 content。

未来启用真实模型时，需要新增实际业务服务端桥接，调整为 service 配方并启用运行时，将官方 rdfz-runtime/server.cjs 打入或复制到服务入口实际依赖的位置。在 startLessonApplication 的当前业务请求内调用，例如：

```js
const content = await completeLessonText(runtimeServices, [
  { role: 'user', content: '请检查这条论证是否存在推理跳步。' }
], { maxTokens: 800, signal: request.signal });
return Response.json({ content });
```

该示例中的 runtimeServices、request 来自当前处理函数参数；不得缓存或借给请求结束后的后台任务。图像消息使用契约指定的 image 数据结构。模型由平台选择，不配置供应商密钥、模型名或 temperature。当前离线规则功能不替换为模型请求。

## 检查范围

已只读检查文件布局、HTML 与 React 入口、构建脚本、Vite 配置、本地存储、规则引擎、事件绑定和 hash 往返导航。未执行仓库脚本、安装依赖、构建或浏览器测试；发布前需实际检查构建产物、资源加载、普通及教师入口和宿主身份交互。
