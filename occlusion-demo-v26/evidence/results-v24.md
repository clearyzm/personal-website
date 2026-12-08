# v24：完整闭环观察消融与感知中断诊断

OFF关闭新增主动观察，普通导航转向保留；Y沿用v22严格观察；GAP沿用Y，但首次允许观察之后的1.5秒不向导航提供新检测和深度自由单元，之后自动恢复。三者同一风险阈值、到达判据、地图和基础规划器。GAP是感知中断诊断，不能当作公平性能基线。

## 全部记录

|划分|场景/种子|条件|结果|碰撞/近失事件|结束秒|等待秒|最小间距米|观察帧/断流帧|
|---|---|---|---|---|---|---|---|
|reference|continue/1020|Y|到达|0/0|36.45|11.444|0.377|5/0|
|development|continue/1020|GAP|到达|0/0|35.85|10.876|0.377|11/10|
|development|continue/1020|OFF|到达|0/0|37.50|12.740|0.377|0/0|
|paired|continue/1040|GAP|到达|0/0|34.35|13.150|0.395|5/10|
|paired|continue/1040|OFF|到达|0/0|37.20|14.280|0.395|0/0|
|paired|continue/1040|Y|到达|0/0|34.20|11.800|0.395|7/0|
|paired|reverse/1042|GAP|到达|0/0|24.90|6.742|0.411|3/10|
|paired|reverse/1042|OFF|到达|0/0|23.10|5.194|0.411|0/0|
|paired|reverse/1042|Y|到达|0/0|23.10|5.194|0.411|2/0|
|paired|stop/1041|GAP|到达|0/0|25.80|7.430|0.396|7/10|
|paired|stop/1041|OFF|到达|0/0|25.05|6.876|0.396|0/0|
|paired|stop/1041|Y|到达|0/0|24.90|6.718|0.396|9/0|

## 统计

```json
{
  "arms": {
    "OFF": {
      "episodes": 3,
      "success_episodes": 3,
      "collision_events": 0,
      "collision_episodes": 0,
      "near_events": 0,
      "near_episodes": 0,
      "timeout_episodes": 0,
      "elapsed_all_mean_s": 28.450000000000003,
      "waiting_all_mean_s": 8.783333333333333,
      "scan_frames": 0,
      "suppressed_sensor_frames": 0
    },
    "Y": {
      "episodes": 3,
      "success_episodes": 3,
      "collision_events": 0,
      "collision_episodes": 0,
      "near_events": 0,
      "near_episodes": 0,
      "timeout_episodes": 0,
      "elapsed_all_mean_s": 27.400000000000002,
      "waiting_all_mean_s": 7.904,
      "scan_frames": 18,
      "suppressed_sensor_frames": 0
    },
    "GAP": {
      "episodes": 3,
      "success_episodes": 3,
      "collision_events": 0,
      "collision_episodes": 0,
      "near_events": 0,
      "near_episodes": 0,
      "timeout_episodes": 0,
      "elapsed_all_mean_s": 28.349999999999998,
      "waiting_all_mean_s": 9.107333333333333,
      "scan_frames": 15,
      "suppressed_sensor_frames": 30
    }
  },
  "Y_vs_OFF": {
    "elapsed_s": {
      "paired_Y_minus_OFF": [
        -3.0,
        -0.15000000000000213,
        0.0
      ],
      "mean": -1.0500000000000007,
      "approx_t_95_ci": [
        -5.249221539578677,
        3.149221539578676
      ]
    },
    "waiting_s": {
      "paired_Y_minus_OFF": [
        -2.4799999999999986,
        -0.15800000000000036,
        0.0
      ],
      "mean": -0.879333333333333,
      "approx_t_95_ci": [
        -4.328477216540513,
        2.5698105498738473
      ]
    }
  },
  "diagnostic_warning": "GAP removes all fresh visual input after first scan; not a fair competing baseline or clean isolation of optical scan gain.",
  "sample_warning": "Only 3 pairs on same restaurant template; correlated scene family; zero observed collisions is not safety proof."
}
```

## 划分与解释

开发1020的Y从v22按字节复用，不重跑，不算新增样本。开发OFF/GAP各记录1次运行，其中OFF与旧v21的V/1020动作与轨迹重合，是重复验证，不计新的独立证据；GAP是新增干预。完成开发与审计后，按冻结配置运行1040/1041/1042各3条件，共9个新回合。所有成功、失败、超时均保留。

三个新种子使用同一餐厅模板，分别继续行走、停步、折返，没有测试新环境类别。Y−OFF比较的是允许观察的总闭环效应，包含运动和信息反馈，不能只归因于新图像。GAP的轨迹会进一步分化，屏蔽全部新视觉也包含与观察无关的信息，不能直接用Y−GAP定量估计主动观察纯收益。

时间统计包含所有回合；超时结束时间不是完成时间。到达：距目标<0.12米、平面速度<0.04米/秒持续0.45秒。等待：速度<0.05米/秒。近失：表面间距<0.2米，连续过程仅记一次。回合率分母为每条件全部3回合。40秒预算按0.15秒周期取整到40.05秒。

原始相机始终采集，GAP只是导航输入被声明为不可用。源metrics中的观测覆盖指标来自未屏蔽的相机检测；本版CSV另列policy_primary_*和delivered_detection_count_total，按实际输入门控重新计算，不能把断流期间的原始检测说成导航已收到。断流期间没有检测、也没有可见自由单元，不会把“未收到图像”当作“区域为空”；轨迹和不确定性继续传播。评分0.12不是碰撞概率；继承制动仍可能风险不可行。

## 研究边界

只有3对，近似置信区间不能证明稳定优势或安全等效。当前1名脚本移动行人+7名静态顾客、已知地图和受控颜色RGB-D仍未改变。没有新增通用视觉、强化学习、多人动态交互或实机验证。

展示视频固定选择开发1020，避免根据配对优劣挑选展示案例。页面同时展示所有新配对结果。它是实际日志离线回放，不是网页在线物理引擎。
