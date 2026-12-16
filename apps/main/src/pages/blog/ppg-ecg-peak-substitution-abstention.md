---
layout: ../../layouts/BlogLayout.astro
title: PPG 房颤筛查中的参考峰值替换与可信拒识笔记
date: 2026-12-10
description: 关于 ECG 参考峰值替换与低质量生理信号可信拒识（Abstention）机制的研究整理。
math: true
---

光电容积脉搏波（PPG）在可穿戴设备中采集成本低，但在运动伪影或信号质量退化场景下，直接依据不稳定的峰间期特征做房颤（AF）分类容易产生假阳性。

## 研究问题与拒识直觉

相比强行对高不确定性窗口给出二分类预测，引入**可信拒识（Abstention）**机制能够在信号不可靠时将样本交还给高置信度复核链路。设模型对第 $i$ 个信号窗口输出的置信度为 $c_i \in [0, 1]$，当采用置信度阈值 $\tau$ 触发拒识时，决策函数可表述为：

$$
\hat{y}_i = \begin{cases} \arg\max_k P(y = k \mid x_i), & c_i \ge \tau \\ \text{Abstain}, & c_i < \tau \end{cases}
$$

结合心电（ECG）参考峰值进行节律对齐与异常峰替换，有助于在建模阶段区分“真实心律不齐”与“PPG 采集畸变”。

> 说明：本篇为课题整理笔记，对应稿件目前处于手稿整理与持续验证阶段，具体文档索引见 [research.wgx-ai.com](https://research.wgx-ai.com)。
