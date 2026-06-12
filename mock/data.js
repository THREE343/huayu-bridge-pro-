// ============================================================
// 华语云桥实习管理系统 — 模拟数据（来源：线上实习项目数据分析报告 2026.6）
// ============================================================

const MockData = {
  _version: 2,  // 数据版本号，升级后自动清除旧缓存

  // --- 导师（2位项目指导老师）---
  mentors: [
    { id: 'M001', name: '张教授', email: 'zhang@whu.edu.cn', phone: '13800001001', department: '武汉大学国际教育学院', avatar: '' },
    { id: 'M002', name: '李老师', email: 'li@whu.edu.cn', phone: '13800001002', department: '武汉大学文学院', avatar: '' }
  ],

  // --- 实习生（来自历届真实名单，代表性抽样）---
  interns: [
    // 2026春 马来西亚诺丁汉项目（活跃）
    { id: 'S001', name: '张鸿宇',   email: 'zhanghy@whu.edu.cn', phone: '13900002001', major: '汉语国际教育', grade: '研二', status: 'active' },
    { id: 'S002', name: '陈苏沄',   email: 'chensy@whu.edu.cn', phone: '13900002002', major: '汉语国际教育', grade: '研一', status: 'active' },
    { id: 'S003', name: '王梦琪',   email: 'wangmq@whu.edu.cn', phone: '13900002003', major: '国际中文教育', grade: '研一', status: 'active' },
    { id: 'S004', name: '王嘉颖',   email: 'wangjy@whu.edu.cn', phone: '13900002004', major: '汉语国际教育', grade: '大三', status: 'active' },
    { id: 'S005', name: '韩惠珍',   email: 'hanhz@whu.edu.cn', phone: '13900002005', major: '汉语国际教育', grade: '大四', status: 'active' },
    { id: 'S006', name: '丁童橙',   email: 'dingtc@whu.edu.cn', phone: '13900002006', major: '汉语国际教育', grade: '大三', status: 'active' },
    { id: 'S007', name: '李欣桐',   email: 'lixt@whu.edu.cn', phone: '13900002007', major: '国际中文教育', grade: '研二', status: 'active' },
    { id: 'S008', name: '林婕希',   email: 'linjx@whu.edu.cn', phone: '13900002008', major: '汉语国际教育', grade: '大三', status: 'active' },
    { id: 'S009', name: '彭贝乔',   email: 'pengbq@whu.edu.cn', phone: '13900002009', major: '汉语国际教育', grade: '大四', status: 'active' },
    { id: 'S010', name: '杨典岚',   email: 'yangdl@whu.edu.cn', phone: '13900002010', major: '汉语国际教育', grade: '研一', status: 'active' },
    // 法国西岱项目（部分）
    { id: 'S011', name: '穆玉静',   email: 'muyj@whu.edu.cn', phone: '13900002011', major: '汉语国际教育', grade: '研二', status: 'active' },
    { id: 'S012', name: '罗鑫婷',   email: 'luoxt@whu.edu.cn', phone: '13900002012', major: '汉语国际教育', grade: '研一', status: 'active' },
    { id: 'S013', name: '林洁雯',   email: 'linjw2@whu.edu.cn', phone: '13900002013', major: '国际中文教育', grade: '研一', status: 'active' },
    { id: 'S014', name: '李想',     email: 'lixiang@whu.edu.cn', phone: '13900002014', major: '汉语国际教育', grade: '研二', status: 'active' },
    { id: 'S015', name: '郑乔茹',   email: 'zhengqr@whu.edu.cn', phone: '13900002015', major: '汉语国际教育', grade: '大三', status: 'active' },
    // 圣母大学项目
    { id: 'S016', name: '刘丽阳',   email: 'liuly@whu.edu.cn', phone: '13900002016', major: '汉语国际教育', grade: '研二', status: 'active' },
    { id: 'S017', name: '谢佳佳',   email: 'xiejj@whu.edu.cn', phone: '13900002017', major: '国际中文教育', grade: '研一', status: 'active' },
    { id: 'S018', name: '黄欣楠',   email: 'huangxn@whu.edu.cn', phone: '13900002018', major: '汉语国际教育', grade: '大四', status: 'active' },
    { id: 'S019', name: '林佥千',   email: 'linjq@whu.edu.cn', phone: '13900002019', major: '汉语国际教育', grade: '研一', status: 'active' },
    // 往期代表
    { id: 'S020', name: '刘子淳',   email: 'liuzc@whu.edu.cn', phone: '13900002020', major: '汉语国际教育', grade: '已毕业', status: 'inactive' },
    { id: 'S021', name: '陈家玮',   email: 'chenjw@whu.edu.cn', phone: '13900002021', major: '汉语国际教育', grade: '已毕业', status: 'inactive' },
    { id: 'S022', name: '曾佳玲',   email: 'zengjl@whu.edu.cn', phone: '13900002022', major: '国际中文教育', grade: '已毕业', status: 'inactive' },
    { id: 'S023', name: '蒋沂珊',   email: 'jiangys@whu.edu.cn', phone: '13900002023', major: '汉语国际教育', grade: '已毕业', status: 'inactive' },
    { id: 'S024', name: '郑星子',   email: 'zhengxz@whu.edu.cn', phone: '13900002024', major: '汉语国际教育', grade: '已毕业', status: 'inactive' }
  ],

  // --- 外国学生（按项目分布，含匹配状态）---
  foreignStudents: [
    // P001 马来西亚诺丁汉大学中文辅导
    { id: 'F001', name: 'Tom (汤姆)',    gender: '男', chineseLevel: '中级', hskLevel: 'HSK4', interests: '中国文化、书法、传统节日', nationality: '美国',     age: 22, projectId: 'P001', matchedInternId: 'S001', matchTime: '2026-03-05' },
    { id: 'F002', name: 'Lisa (丽莎)',   gender: '女', chineseLevel: '初级', hskLevel: 'HSK3', interests: '中文歌曲、旅游、美食',     nationality: '英国',     age: 20, projectId: 'P001', matchedInternId: 'S002', matchTime: '2026-03-06' },
    { id: 'F003', name: 'Kim (金秀雅)',  gender: '女', chineseLevel: '高级', hskLevel: 'HSK5', interests: '中国文学、商务汉语',         nationality: '韩国',     age: 24, projectId: 'P001', matchedInternId: null,    matchTime: null },
    { id: 'F004', name: 'Ali (阿里)',    gender: '男', chineseLevel: '初级', hskLevel: 'HSK3', interests: '日常会话、足球、电影',       nationality: '马来西亚', age: 21, projectId: 'P001', matchedInternId: null,    matchTime: null },
    { id: 'F005', name: 'Emma (艾玛)',   gender: '女', chineseLevel: '中级', hskLevel: 'HSK4', interests: '中国历史、书法',               nationality: '澳大利亚', age: 23, projectId: 'P001', matchedInternId: null,    matchTime: null },
    { id: 'F006', name: 'Sara (莎拉)',   gender: '女', chineseLevel: '初级', hskLevel: 'HSK2', interests: '中文基础、中国菜',             nationality: '美国',     age: 19, projectId: 'P001', matchedInternId: null,    matchTime: null },
    // P002 法国巴黎西岱大学中法语伴
    { id: 'F007', name: 'Marie (玛丽)',  gender: '女', chineseLevel: '中级', hskLevel: 'HSK4', interests: '中法文化对比、艺术史',         nationality: '法国',     age: 23, projectId: 'P002', matchedInternId: 'S011', matchTime: '2026-03-10' },
    { id: 'F008', name: 'Pierre (皮埃尔)', gender: '男', chineseLevel: '初级', hskLevel: 'HSK3', interests: '中国电影、哲学',               nationality: '法国',     age: 25, projectId: 'P002', matchedInternId: null,    matchTime: null },
    { id: 'F009', name: 'Sophie (苏菲)', gender: '女', chineseLevel: '高级', hskLevel: 'HSK5', interests: '中国现代文学、翻译',           nationality: '法国',     age: 22, projectId: 'P002', matchedInternId: null,    matchTime: null },
    { id: 'F010', name: 'Lucas (卢卡)',  gender: '男', chineseLevel: '中级', hskLevel: 'HSK4', interests: '商务汉语、国际贸易',           nationality: '法国',     age: 24, projectId: 'P002', matchedInternId: null,    matchTime: null },
    // P003 美国圣母大学单班课实习
    { id: 'F011', name: 'John (约翰)',   gender: '男', chineseLevel: '初级', hskLevel: 'HSK2', interests: '中文口语、美国文化',             nationality: '美国',     age: 20, projectId: 'P003', matchedInternId: 'S016', matchTime: '2026-02-20' },
    { id: 'F012', name: 'Anna (安娜)',   gender: '女', chineseLevel: '中级', hskLevel: 'HSK4', interests: '中国古典诗词、音乐',           nationality: '美国',     age: 21, projectId: 'P003', matchedInternId: 'S017', matchTime: '2026-02-22' },
    { id: 'F013', name: 'David (大卫)',  gender: '男', chineseLevel: '高级', hskLevel: 'HSK5', interests: '当代中国政治、经济',           nationality: '美国',     age: 23, projectId: 'P003', matchedInternId: null,    matchTime: null },
    // P006 泰国拉卡邦文化交流活动
    { id: 'F014', name: 'Pim (萍)',      gender: '女', chineseLevel: '初级', hskLevel: 'HSK2', interests: '中国武术、茶文化',               nationality: '泰国',     age: 20, projectId: 'P006', matchedInternId: null,    matchTime: null },
    { id: 'F015', name: 'Bank (班克)',   gender: '男', chineseLevel: '中级', hskLevel: 'HSK3', interests: '中国科技、社交媒体',           nationality: '泰国',     age: 22, projectId: 'P006', matchedInternId: null,    matchTime: null },
    // P007 元中文平台实习
    { id: 'F016', name: 'Yuki (优希)',   gender: '女', chineseLevel: '初级', hskLevel: 'HSK2', interests: '中文日常会话、日本动漫',         nationality: '日本',     age: 19, projectId: 'P007', matchedInternId: null,    matchTime: null },
    { id: 'F017', name: 'Marco (马可)',  gender: '男', chineseLevel: '中级', hskLevel: 'HSK4', interests: '中国历史、丝绸之路',           nationality: '意大利',   age: 26, projectId: 'P007', matchedInternId: null,    matchTime: null }
  ],

  // --- 项目（基于真实7个项目）---
  projects: [
    {
      id: 'P001',
      name: '马来西亚诺丁汉大学中文辅导',
      mentorId: 'M001',
      startDate: '2024-03-01',
      endDate: '2026-07-15',
      description: '与 University of Nottingham Malaysia (UNM) 合作的一对一线上中文辅导项目。每学期15-20名武大学生为UNM中文学习者提供每周一对一辅导，涵盖听说读写四项技能。自2024年春起已连续运行5个学期，累计57人次参与。',
      internIds: ['S001','S002','S003','S004','S005','S006','S007','S008','S009','S010'],
      status: 'active',
      tasks: [
        { id: 'T001', title: '完成首次一对一辅导教学设计', desc: '根据UNM学生的HSK水平和学习目标，设计第一堂一对一辅导课的教学方案，包含教学目标、内容、方法和评估方式。', deadline: '2026-03-10', assignedTo: ['S001','S002','S003','S004','S005'], status: 'completed', attachments: [] },
        { id: 'T002', title: '提交中期教学反思报告', desc: '对前半学期一对一辅导实践进行反思总结，分析辅导效果、学生进步、存在问题及改进措施，不少于2000字。', deadline: '2026-05-15', assignedTo: ['S001','S002','S003','S004','S005','S006','S007','S008','S009','S010'], status: 'in_progress', attachments: [] },
        { id: 'T003', title: '填写课后评估表（每周）', desc: '每次辅导后填写课后评估表，记录学生出勤、学习内容、掌握情况、下次计划。本学期需完成200+份评估表。', deadline: '2026-07-10', assignedTo: ['S001','S002','S003','S004','S005','S006','S007','S008','S009','S010'], status: 'in_progress', attachments: [] },
        { id: 'T004', title: '参加集体备课（每月一次）', desc: '参与线上集体备课会议，分享教学经验、讨论共性问题、优化教学方法。本学期计划4次集体备课。', deadline: '2026-06-30', assignedTo: ['S001','S002','S003','S004','S005','S006','S007','S008','S009','S010'], status: 'in_progress', attachments: [] }
      ]
    },
    {
      id: 'P002',
      name: '法国巴黎西岱大学中法语伴',
      mentorId: 'M001',
      startDate: '2024-09-01',
      endDate: '2026-08-31',
      description: '与 Université Paris Cité (UPC) 合作的一对一中法语伴项目（线上）。武大学生与法国中文学习者配对，进行双语交流辅导。2024秋启动，每学期20-24人，2026春报名人数突破61人，累计103人次（含报名）。',
      internIds: ['S011','S012','S013','S014','S015','S001','S005'],
      status: 'active',
      tasks: [
        { id: 'T005', title: '完成语伴匹配与首次沟通', desc: '根据中法双方学生的语言水平和兴趣进行配对，完成首次线上见面沟通，确定每周交流时间和学习目标。', deadline: '2026-03-15', assignedTo: ['S011','S012','S013','S014','S015'], status: 'completed', attachments: [] },
        { id: 'T006', title: '提交课后总结（每周）', desc: '每次语伴交流后提交简要课后总结，记录交流内容、语言进步和文化收获。本学期计划11周×多人份。', deadline: '2026-06-30', assignedTo: ['S011','S012','S013','S014','S015','S001','S005'], status: 'in_progress', attachments: [] },
        { id: 'T007', title: '撰写学期辅导汇总报告', desc: '对整学期语伴交流活动进行汇总，统计交流次数、主题分布、学生进步情况，作为项目存档。', deadline: '2026-07-20', assignedTo: ['S011','S012','S013','S014','S015'], status: 'pending', attachments: [] }
      ]
    },
    {
      id: 'P003',
      name: '美国圣母大学单班课实习',
      mentorId: 'M002',
      startDate: '2025-07-01',
      endDate: '2026-06-30',
      description: '与 University of Notre Dame 合作的单班课线上实习教师项目。三校联合（武大+北师大+华中师大），2025-2026学年录用13人，含培训（2025.7.27-29）、教学实践和个人反思。',
      internIds: ['S016','S017','S018','S019'],
      status: 'active',
      tasks: [
        { id: 'T008', title: '完成暑期教学培训', desc: '参加圣母大学单班课培训（2025.7.27-29三天），学习在线中文教学法、课堂管理技巧、技术工具使用。', deadline: '2025-07-29', assignedTo: ['S016','S017','S018','S019'], status: 'completed', attachments: [] },
        { id: 'T009', title: '提交个人教学反思', desc: '基于培训内容和教学实践，撰写个人教学反思心得，分析自身优势、不足和成长方向，2000字以上。', deadline: '2026-04-30', assignedTo: ['S016','S017','S018','S019'], status: 'in_progress', attachments: [] },
        { id: 'T010', title: '录制课堂教学展示视频', desc: '录制一节完整的线上课堂教学展示（40-45分钟），展示教学方法和师生互动。', deadline: '2026-06-15', assignedTo: ['S016','S017','S018','S019'], status: 'pending', attachments: [] }
      ]
    },
    {
      id: 'P004',
      name: 'LFL实习（美国合作高校）',
      mentorId: 'M002',
      startDate: '2021-09-01',
      endDate: '2023-12-31',
      description: '与美国密歇根大学、纽约大学、布兰迪斯大学、新墨西哥大学合作的线上/混合实习助教项目。2021-2023年三批次共32人参与，已发放25份实习证书。项目现已存档。',
      internIds: ['S020','S021','S022','S023'],
      status: 'completed',
      tasks: [
        { id: 'T011', title: '实习助教期末总结', desc: '完成学期实习助教工作总结，涵盖课程支持、学生辅导、教学材料制作等内容。', deadline: '2023-12-20', assignedTo: ['S020','S021','S022','S023'], status: 'completed', attachments: [] }
      ]
    },
    {
      id: 'P005',
      name: '圣文森口语交流项目',
      mentorId: 'M002',
      startDate: '2017-03-01',
      endDate: '2017-06-30',
      description: '与美国圣文森学院 (Saint Vincent College) 合作的一对一口语语伴项目，15级汉语国际教育专业9人参与，是线上实习的先行探索项目。包含外语焦虑量表测评。',
      internIds: ['S024'],
      status: 'completed',
      tasks: [
        { id: 'T012', title: '完成外语焦虑量表测评', desc: '对语伴学生进行 Foreign Language Anxiety Scale 测评，分析数据并撰写报告。', deadline: '2017-06-15', assignedTo: ['S024'], status: 'completed', attachments: [] }
      ]
    },
    {
      id: 'P006',
      name: '泰国拉卡邦文化交流活动',
      mentorId: 'M001',
      startDate: '2025-09-01',
      endDate: '2026-12-31',
      description: '与泰国拉卡邦先皇理工大学 (KMITL) 合作的线上文化交流活动。2025年启动，约200人参与（中泰双方），含活动策划、线上互动和文化展示。',
      internIds: ['S001','S003','S006','S007'],
      status: 'active',
      tasks: [
        { id: 'T013', title: '设计线上文化交流活动方案', desc: '设计中泰文化交流活动方案，包含活动流程、互动环节、文化展示内容。', deadline: '2026-04-15', assignedTo: ['S001','S003','S006','S007'], status: 'in_progress', attachments: [] },
        { id: 'T014', title: '撰写活动新闻稿', desc: '活动结束后撰写新闻稿，记录活动过程、参与情况和成果，用于项目宣传和存档。', deadline: '2026-07-01', assignedTo: ['S001','S003'], status: 'pending', attachments: [] }
      ]
    },
    {
      id: 'P007',
      name: '元中文（MetaLingo）平台实习',
      mentorId: 'M001',
      startDate: '2023-03-01',
      endDate: '2026-12-31',
      description: '与元中文线上中文教学平台合作的平台实习教师项目。实习生通过平台进行线上中文教学实践，面向全球中文学习者。平台运营性质，参与人数动态变化。',
      internIds: ['S002','S008','S010','S014'],
      status: 'active',
      tasks: [
        { id: 'T015', title: '完成平台教学能力认证', desc: '通过元中文平台的教学能力测评和认证流程，获得平台实习教师资格。', deadline: '2026-03-30', assignedTo: ['S002','S008','S010','S014'], status: 'completed', attachments: [] },
        { id: 'T016', title: '提交平台教学数据月报', desc: '每月汇总在元中文平台的教学数据：上课次数、学生数、教学评价等。', deadline: '2026-06-30', assignedTo: ['S002','S008','S010','S014'], status: 'in_progress', attachments: [] }
      ]
    }
  ],

  // --- 备课空间 ---
  lessonSpaces: [
    {
      id: 'LS001', name: 'UNM备课空间 — 张鸿宇 & 陈苏沄', projectId: 'P001', members: ['S001','S002'],
      goal: '协作设计HSK4级一对一辅导教案',
      files: [
        { id: 'F001', name: '第一次集体备课记录汇总.docx', uploader: 'S001', time: '2026-03-05 14:30', size: '245KB' },
        { id: 'F002', name: 'HSK4听力训练_课堂活动设计.pptx', uploader: 'S002', time: '2026-03-08 09:15', size: '1.2MB' },
        { id: 'F003', name: '课后评估表_模板.docx', uploader: 'S001', time: '2026-03-12 16:00', size: '180KB' }
      ],
      messages: [
        { from: 'S001', name: '张鸿宇', text: '陈苏沄，我看了上次集体备课的记录，觉得导入环节可以加入马来西亚文化对比，你觉得呢？', time: '2026-03-05 15:00' },
        { from: 'S002', name: '陈苏沄', text: '好主意！中马文化对比能帮助学生更好理解语境，我找一些材料放到共享文件夹。', time: '2026-03-05 15:10' },
        { from: 'S001', name: '张鸿宇', text: '太棒了！另外课后评估表的模板我改好了，增加了学生自评部分。', time: '2026-03-07 20:30' }
      ]
    },
    {
      id: 'LS002', name: 'UPC语伴空间 — 穆玉静 & 罗鑫婷', projectId: 'P002', members: ['S011','S012'],
      goal: '中法语伴交流活动策划与材料准备',
      files: [
        { id: 'F004', name: '中法文化交流话题库.docx', uploader: 'S011', time: '2026-04-02 10:00', size: '320KB' },
        { id: 'F005', name: '法语基础表达_参考手册.pdf', uploader: 'S012', time: '2026-04-05 11:20', size: '3.5MB' }
      ],
      messages: [
        { from: 'S011', name: '穆玉静', text: '罗鑫婷，我整理了一份中法文化交流话题库（30个话题），你看一下是否合适？', time: '2026-04-02 10:05' },
        { from: 'S012', name: '罗鑫婷', text: '收到！话题覆盖很全面，我觉得可以按难度分级，方便不同水平的学生使用。', time: '2026-04-04 14:30' }
      ]
    }
  ],

  // --- 教案资源库（对应报告中的真实文档类型）---
  resources: [
    { id: 'R001', title: 'HSK4级综合课教案：中国传统节日',            category: 'HSK4', topic: '文化',   ageGroup: '成人', author: '张教授', time: '2026-02-15', pinned: true,  featured: true,  type: '教案', downloads: 156 },
    { id: 'R002', title: '初级汉语口语课件：购物与讨价还价',          category: 'HSK3', topic: '生活',   ageGroup: '成人', author: '李老师', time: '2026-02-20', pinned: false, featured: true,  type: '课件', downloads: 98 },
    { id: 'R003', title: '一对一中文辅导过程记录模板',                 category: 'HSK4', topic: '教学法', ageGroup: '成人', author: '张教授', time: '2026-03-01', pinned: true,  featured: false, type: '文档', downloads: 210 },
    { id: 'R004', title: '课后评估表模板与使用说明',                   category: '通用', topic: '教学法', ageGroup: '成人', author: '李老师', time: '2026-03-10', pinned: true,  featured: true,  type: '文档', downloads: 289 },
    { id: 'R005', title: '汉语声调教学技巧与练习',                     category: 'HSK2', topic: '语音',   ageGroup: '青少年', author: '张教授', time: '2026-03-18', pinned: false, featured: true,  type: '教案', downloads: 134 },
    { id: 'R006', title: '线上中文课堂互动游戏大全：50个活动',        category: 'HSK3', topic: '教学法', ageGroup: '儿童', author: '李老师', time: '2026-04-05', pinned: true,  featured: true,  type: '文档', downloads: 289 },
    { id: 'R007', title: '中法文化交流话题库（30个话题）',             category: 'HSK4', topic: '文化',   ageGroup: '成人', author: '穆玉静', time: '2026-04-02', pinned: false, featured: true,  type: '文档', downloads: 76 },
    { id: 'R008', title: '集体备课记录汇总模板',                       category: '通用', topic: '教学法', ageGroup: '成人', author: '张教授', time: '2026-01-10', pinned: false, featured: false, type: '文档', downloads: 45 }
  ],

  // --- 实习报告 ---
  reports: [
    { id: 'RP001', internId: 'S001', internName: '张鸿宇', projectId: 'P001', type: 'weekly', week: '第3周', title: '第三周UNM一对一辅导报告', content: '本周完成了3次一对一中文辅导，学生Tom在声调方面进步明显。通过手势法和夸张法帮助学生理解四声的区别。同时我也发现自己在课堂时间把控上还需要加强，有时会超时5-10分钟。课后评估表已按时提交。', score: 88, comment: '教学设计有创意，声调教学方法得当。注意课堂时间管理。继续保持！', status: 'reviewed', submitTime: '2026-03-21', reviewTime: '2026-03-23', attachments: [] },
    { id: 'RP002', internId: 'S002', internName: '陈苏沄', projectId: 'P001', type: 'weekly', week: '第3周', title: '第三周UNM一对一辅导报告', content: '本周重点训练了学生Lisa的汉字书写能力。从基本笔画开始，逐步过渡到简单合体字。Lisa对汉字的结构理解有进步，但笔顺仍然容易出错。我参考了课后评估表的数据，调整了下周的教学重点。', score: null, comment: '', status: 'pending', submitTime: '2026-03-21', reviewTime: null, attachments: [] },
    { id: 'RP003', internId: 'S011', internName: '穆玉静', projectId: 'P002', type: 'weekly', week: '第3周', title: '第三周UPC语伴交流报告', content: '本周与法国语伴Marie进行了两次线上交流，主题围绕中法节日文化对比。Marie对中国春节和中秋节表现出浓厚兴趣。同时我也学习了法国国庆日（7月14日）的相关知识，双向文化交流效果显著。', score: 85, comment: '文化对比角度新颖，双向交流效果好。可以适当增加语言练习的比重。', status: 'reviewed', submitTime: '2026-03-20', reviewTime: '2026-03-22', attachments: [] },
    { id: 'RP004', internId: 'S012', internName: '罗鑫婷', projectId: 'P002', type: 'weekly', week: '第3周', title: '第三周UPC语伴交流报告', content: '本周主要工作是协助整理中法文化交流话题库，从新闻、文学、日常对话等不同来源筛选适合中级水平的话题。同时也进行了两次语伴交流实践。', score: null, comment: '', status: 'pending', submitTime: '2026-03-20', reviewTime: null, attachments: [] },
    { id: 'RP005', internId: 'S016', internName: '刘丽阳', projectId: 'P003', type: 'monthly', week: '3月', title: '圣母大学单班课3月教学反思', content: '本月完成了暑期培训后的首次独立授课。参考培训中学到的在线教学技巧，使用了互动白板和分组讨论功能。学生在课堂参与度上有明显提升。同时也发现了在技术工具使用上还需要更加熟练。已撰写个人教学反思心得。', score: 90, comment: '培训效果转化好，教学反思有深度。技术工具使用可进一步加强。', status: 'reviewed', submitTime: '2026-03-28', reviewTime: '2026-03-29', attachments: [] },
    { id: 'RP006', internId: 'S018', internName: '黄欣楠', projectId: 'P003', type: 'monthly', week: '3月', title: '圣母大学单班课3月教学反思', content: '本月教学实践中尝试了翻转课堂模式，课前让学生观看视频预习，课上更多时间用于互动练习。学生反馈积极。但在课堂节奏把控上还有改进空间。', score: null, comment: '', status: 'pending', submitTime: '2026-03-28', reviewTime: null, attachments: [] }
  ],

  // --- 请假记录 ---
  leaveRequests: [
    { id: 'L001', internId: 'S001', internName: '张鸿宇', type: '事假', startDate: '2026-04-10', endDate: '2026-04-10', reason: '参加武汉大学研究生学术论坛', attachment: '', status: 'approved' },
    { id: 'L002', internId: 'S003', internName: '王梦琪', type: '病假', startDate: '2026-04-15', endDate: '2026-04-16', reason: '感冒发烧，遵医嘱休息', attachment: '诊断证明.jpg', status: 'pending' }
  ],

  // --- 上课时间（一对一辅导的固定时段）---
  schedules: [
    { id: 'SC001', internId: 'S001', day: '周一', startTime: '10:00', endTime: '11:30', repeat: 'weekly' },
    { id: 'SC002', internId: 'S001', day: '周三', startTime: '14:00', endTime: '15:30', repeat: 'weekly' },
    { id: 'SC003', internId: 'S002', day: '周二', startTime: '09:00', endTime: '10:30', repeat: 'weekly' },
    { id: 'SC004', internId: 'S002', day: '周四', startTime: '10:00', endTime: '11:30', repeat: 'weekly' },
    { id: 'SC005', internId: 'S011', day: '周一', startTime: '16:00', endTime: '17:30', repeat: 'weekly' },
    { id: 'SC006', internId: 'S011', day: '周五', startTime: '14:00', endTime: '15:30', repeat: 'weekly' }
  ],

  // --- 证书（基于LFL项目真实发放的证书）---
  certificates: [
    { id: 'C001', internId: 'S020', internName: '刘子淳', projectId: 'P004', projectName: 'LFL实习（美国合作高校）', issueDate: '2023-06-20', status: 'issued', verifyCode: 'HY2023-C001-XK9F' },
    { id: 'C002', internId: 'S021', internName: '陈家玮', projectId: 'P004', projectName: 'LFL实习（美国合作高校）', issueDate: '2023-06-20', status: 'issued', verifyCode: 'HY2023-C002-ML4T' },
    { id: 'C003', internId: 'S022', internName: '曾佳玲', projectId: 'P004', projectName: 'LFL实习（美国合作高校）', issueDate: '2022-12-15', status: 'issued', verifyCode: 'HY2022-C003-PQ7R' },
    { id: 'C004', internId: 'S024', internName: '郑星子', projectId: 'P005', projectName: '圣文森口语交流项目', issueDate: '2017-06-30', status: 'issued', verifyCode: 'HY2017-C001-SV2A' }
  ],

  // --- 智能匹配（基于真实学生能力维度）---
  matchingProfiles: [
    { internId: 'S001', name: '张鸿宇', interests: 85, language: 78, personality: 90, teaching: 88, matchScore: 85 },
    { internId: 'S002', name: '陈苏沄', interests: 90, language: 82, personality: 75, teaching: 85, matchScore: 83 },
    { internId: 'S003', name: '王梦琪', interests: 75, language: 90, personality: 80, teaching: 82, matchScore: 82 },
    { internId: 'S011', name: '穆玉静', interests: 88, language: 85, personality: 82, teaching: 90, matchScore: 86 },
    { internId: 'S012', name: '罗鑫婷', interests: 82, language: 78, personality: 88, teaching: 80, matchScore: 82 },
    { internId: 'S016', name: '刘丽阳', interests: 80, language: 88, personality: 75, teaching: 92, matchScore: 84 },
    { internId: 'S018', name: '黄欣楠', interests: 78, language: 82, personality: 85, teaching: 78, matchScore: 80 }
  ],

  // --- 通知 ---
  notifications: [
    { id: 'N001', title: '【项目通知】2026春季线上实习项目全面启动', content: '马来西亚诺丁汉大学（20人）、法国巴黎西岱大学（61人报名）2026春季项目已正式启动，请各位实习生登录系统查看任务分配。', time: '2026-03-01', read: true, target: 'all' },
    { id: 'N002', title: '【规模突破】西岱项目报名人数首次突破60人', content: '法国西岱大学2026春季学期报名人数达61人，是2024年启动时的2.5倍，品牌影响力持续扩大。请做好匹配和分组准备工作。', time: '2026-03-05', read: false, target: 'all' },
    { id: 'N003', title: '【任务提醒】中期教学反思报告即将截止', content: '提醒：中期教学反思报告提交截止日期为5月15日，请未完成的同学参考课后评估表数据，抓紧时间撰写。', time: '2026-05-10', read: false, target: 'interns' },
    { id: 'N004', title: '【批阅通知】有新的实习报告待批阅', content: '陈苏沄和罗鑫婷的第三周实习报告已提交，请导师及时批阅。', time: '2026-03-21', read: false, target: 'mentors' },
    { id: 'N005', title: '【培训通知】圣母大学单班课暑期培训', content: '圣母大学2026暑期单班课培训将于7月下旬举行（参考2025年7.27-29培训安排），请相关实习生提前预留时间。', time: '2026-06-01', read: false, target: 'interns' }
  ],

  // --- 作品集条目 ---
  portfolioItems: [
    { internId: 'S001', type: '教案', title: 'HSK4级一对一辅导教案：问候与介绍', date: '2026-03-08', projectName: '马来西亚诺丁汉大学中文辅导' },
    { internId: 'S001', type: '反思', title: '第三周教学反思：声调教学策略优化', date: '2026-03-21', projectName: '马来西亚诺丁汉大学中文辅导' },
    { internId: 'S001', type: '报告', title: '中期教学反思报告', date: '2026-05-15', projectName: '马来西亚诺丁汉大学中文辅导' },
    { internId: 'S001', type: '课件', title: '中泰文化交流活动展示课件', date: '2026-04-10', projectName: '泰国拉卡邦文化交流活动' },
    { internId: 'S011', type: '文档', title: '中法文化交流话题库（30个话题）', date: '2026-04-02', projectName: '法国巴黎西岱大学中法语伴' },
    { internId: 'S016', type: '反思', title: '圣母大学单班课培训反思心得', date: '2025-08-01', projectName: '美国圣母大学单班课实习' }
  ]
};

// 评分趋势数据（张鸿宇，连续3学期参与）
MockData.scoreTrends = {
  'S001': [
    { month: '2024-09', score: 72 },
    { month: '2025-03', score: 78 },
    { month: '2025-09', score: 82 },
    { month: '2026-01', score: 85 },
    { month: '2026-03', score: 88 }
  ]
};

// 能力雷达数据
MockData.abilityRadar = {
  'S001': { 教学设计: 88, 课堂管理: 78, 语言知识: 90, 文化素养: 85, 技术应用: 82, 评估能力: 80 },
  'S011': { 教学设计: 85, 课堂管理: 80, 语言知识: 88, 文化素养: 90, 技术应用: 78, 评估能力: 82 }
};
