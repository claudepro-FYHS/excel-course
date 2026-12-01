/* 视频设定 —— 老师可自行修改
   local   : （可选）老师自己录的 mp4，例如 local: "video/ch1.mp4"
   youtube : 嵌入的 YouTube 视频，{id:"11位代码", title:"标题"}；或整个播放清单 {list:"PL…", title:"…"}
   search  : 额外的搜索关键字（会产生 YouTube / Bilibili 搜索按钮） */
window.VIDEOS = {
  1: { 
       youtube: [ {id: "wg3R5LdQ56k", title: "PAPAYA 电脑教室：Excel 基础教学 01 — Excel 入门"} ],
       search: ["Excel 入门教学 界面介绍"] },
  2: { 
       youtube: [ {id: "wg3R5LdQ56k", title: "PAPAYA 电脑教室：Excel 入门（含资料输入、自动产生数列）"} ],
       search: ["Excel 单元格 自动填充 教学"] },
  3: { 
       youtube: [ {list: "PL7enJ2-v6SPm-EHMuRMCG7R7C-vXQugNM", title: "PAPAYA 电脑教室：Excel 基础教学（完整播放清单）"} ],
       search: ["Excel 行高 列宽 合并单元格 设置单元格格式"] },
  4: { 
       youtube: [ {list: "PL7enJ2-v6SPm-EHMuRMCG7R7C-vXQugNM", title: "PAPAYA 电脑教室：Excel 基础教学（完整播放清单）"} ],
       search: ["Excel 工作表 复制 移动 分组 教学"] },
  5: { 
       youtube: [ {id: "gOASqU7wHkQ", title: "PAPAYA 电脑教室：Excel 基础教学 16 — 含绝对参照设定"} ],
       search: ["Excel 公式 相对参照 绝对参照"] },
  6: { 
       youtube: [ {list: "PL7enJ2-v6SPm-EHMuRMCG7R7C-vXQugNM", title: "PAPAYA 电脑教室：Excel 基础教学（含图表制作）"} ],
       search: ["Excel 图表 制作 教学"] },
  7: { 
       youtube: [ {list: "PL7enJ2-v6SPm-EHMuRMCG7R7C-vXQugNM", title: "PAPAYA 电脑教室：Excel 基础教学（含页首页尾设计）"} ],
       search: ["Excel 页首页尾 页面设置 打印"] },
  8: { 
       youtube: [ {id: "mBAcmhK-NRg", title: "PAPAYA 电脑教室：Excel 基础教学 15 — 逻辑函数 IF"},
                  {id: "gOASqU7wHkQ", title: "PAPAYA 电脑教室：Excel 基础教学 16 — VLOOKUP 函数 & 绝对参照"} ],
       search: ["Excel 函数 SUM AVERAGE RANK 教学", "Excel COUNTIF 条件格式"] }
};
