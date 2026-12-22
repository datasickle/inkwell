---
title: 命题逻辑
date: 2020-12-20T00:00:00+08:00
tags: ["离散数学", "命题逻辑"]
excerpt: 离散数学笔记：命题与真值、联结词、等价与蕴含、对偶式、范式与主合取/主析取范式，用真值表逐条推导。
draft: false
---

## 1.命题逻辑

### 命题

> 能**分辨/判断真假**的**陈述句**。也可以说命题是**表达判断**的**陈述句**。

$\bullet$陈述句是命题的**必要不充分**条件。例如：我正在说谎

​ 因为命题构成的**必要条件**就是**陈述句**，例句确实是陈述句，所以是**必要**的。

​ 但命题有其**真值**，而例句**无法判断**其**真假**，所以这句话又是**不充分**的。

$\bullet$因为例句为**悖论**：从它的真能推断出他的假，也能从假推断出真

> 若真值为T，那么他就正在说谎话，那么”我正在说谎”这句话就是假的。

​ 也就是说，”我正在说谎”为真，那么我确实就在说谎，所以这句话是假的。

> 若真值为F，那么他就没有说谎话，那么”我正在说谎”这句话就是真的。

​ 也就是说，”我正在说谎”为假，那么我就没有说谎，所以这句话是真的。

### 真值

> 一个命题的判断只有两种结果：**真**$(true)$或者**假**$(false)$，将这种结果赋值给命题，得到的就是命题的**真值**。

命题的真值为真：一个命题所表达的**判断**与**客观**情况**一致**，记作**T**$(true)$。

如：北京是中国的首都。

命题的真值为假：一个命题所表达的**判断**与**客观**情况**不一致**，记作**F**$(false)$

如：韩国有银河系那么大。

$\bullet$判断一句话是否为命题有两个关键：

$(1)$.是陈述句

$(2)$.有且只有一个真值

### 分类

> 原子命题（简单命题）：**不能**再**分解**成更简单陈述句的命题
>
> 复合命题（分子命题）：由若干个**联结词**，**标点符号**及**原子命题**复合构成的命题

### 联结词

> 命题之间的**操作符**（运算符）

1：否定 $\neg P$ “非”运算

> $\neg P$的值与P相反

| P | $\neg P$ |
| :---: | :---: |
| T | F |
| F | T |

2：合取 $P \wedge Q$ “与”运算

> 只有在P与Q**均为**真时，$P \wedge Q$ 才为真。

| P | Q | $P \wedge Q$ |
| :---: | :---: | :---: |
| T | F | F |
| F | T | F |
| T | T | T |
| F | F | F |

3：析取 $P \vee Q$ “或”运算

> 当P或Q**其中一个**为真时，$P \vee Q$便为真。

| P | Q | $P \vee Q$ |
| :---: | :---: | :---: |
| T | F | T |
| F | T | T |
| T | T | T |
| F | F | F |

4：条件 $P \to Q$ “若P则Q”

> 当前提$(P)$为真时，结论$(Q)$为假时，则命题无效，真值为假，其他情况均为真。

| P | Q | $P \to Q$ |
| :---: | :---: | :---: |
| T | F | F |
| F | T | T |
| T | T | T |
| F | F | T |

5：双条件 $P \leftrightarrow Q$ “P当且仅当Q” 等同于$(P \to Q) \wedge (Q \to P)$

> 当前提$(P)$成为真时，**只能**得出$(Q)$这个结论。也就是说，当结论$(Q)$存在时，那么前提P一定存在，可以推导。当P为真时，Q一定为真。当P为假时，Q一定为假。P和Q的值**一致**时，$P \leftrightarrow Q$的真值才为真。

| P | Q | $P \leftrightarrow Q$ |
| :---: | :---: | :---: |
| T | F | F |
| F | T | F |
| T | T | T |
| F | F | T |

### 命题公式

> 命题公式 = 复合命题（合成公式）

$\bullet$单个命题变元是命题公式（如P）

$\bullet$如果 A 是命题公式, 则$\neg A$也是

$\bullet$如果 A, B 是命题公式, 则 $A\wedge B, A\vee B, A\to B, A\leftrightarrow B $也是

$\bullet$有限次使用上面 1~3 得到的符号串都是命题公式

### 联结词优先级

> $\neg,\wedge,\vee,\to,\leftrightarrow$
>
> 口诀，”非”一”合”二”析”第三，”双条件”跟在屁股后面。

### 翻译

> 理解根本逻辑含义

---

## 2.等价

> 给定两个命题公式$A,B$，如果其**真值**在**所有变元**的**不同指派**下总是**相同**，就说$A$与$B$逻辑相等，也即等价。记作$A \iff B$。

例：$P\leftrightarrow Q \iff (P\to Q)\wedge(Q\to P)$

真值表：

若两个命题公式的真值表相同，则它们必定等价。

| P | Q | $P\leftrightarrow Q$ | $(P\to Q)\wedge(Q\to P)$ |
| :---: | :---: | :---: | :---: |
| T | F | F | F |
| F | T | F | F |
| T | T | T | T |
| F | F | T | T |

### 十大等价式

1. 对合律：$\neg \neg P \iff P$
2. 幂等律：$P\vee P \iff P$ ，$P\wedge P \iff P$
3. 结合律：

   $$\begin {cases}(P\vee Q)\vee R \iff P\vee(Q\vee R)\\ (P\wedge Q)\wedge R \iff P\wedge(Q\wedge R)\end{cases}$$
4. 交换律：

   $$\begin {cases} P\vee Q\iff Q\vee P\\ P\wedge Q\iff Q\wedge P \end{cases}$$
5. 分配律：

   $$\begin {cases}P\vee (Q\wedge R) \iff (P\vee Q)\wedge (P\vee R)\\ P\wedge (Q\vee R) \iff (P\wedge Q)\vee (P\wedge R)\end{cases}$$
6. 吸收律：

   $$\begin {cases}P\vee (P\wedge Q) \iff P\\ P\wedge (P\vee Q) \iff P\end{cases}$$
7. 德·摩根律：

   $$\begin{cases} \neg(P\vee Q) \iff \neg P \wedge \neg Q \\ \neg (P\wedge Q) \iff \neg P \vee \neg Q \end{cases}$$
8. 同一律：

   $$\begin{cases}P\vee F \iff P \\ P\wedge T \iff P\end{cases}$$
9. 零律：

   $$\begin{cases}P\vee T \iff T \\ P\wedge F \iff F \end{cases}$$
10. 否定律（互补律）：

    $$\begin{cases}P\vee \neg P \iff T \\ P\wedge \neg P \iff F \end{cases}$$

10. 类似于幂等律

### 补充

条件命题等价式：

$P\leftrightarrow Q \iff (P\to Q)\wedge(Q\to P)$

$P\to Q \iff \neg P \vee Q $

$P \to Q \iff \neg Q \to \neg P$

$P\leftrightarrow Q \iff (\neg P \vee Q)\wedge (P\vee \neg Q)$（为上个式子的变形）

$P \leftrightarrow Q \iff (P \wedge Q)\vee (\neg P \wedge \neg Q)$

等价公式的证明方法：

1.列真值表。若两个公式真值表一样，则必定等价。

2.用等价公式变换（用置换定律）。

### 等价置换

> A是一个命题公式，X是A的子公式（X是A中的一部分且也是合成公式），若X$\iff$Y，用Y代替A中的X，得到新公式B，则$A\iff B$。

**例题：**

证明：$(\neg P \vee Q)\to (P\wedge Q) \iff P$

​ $(\neg P \vee Q)\to (P\wedge Q)$ 左边

​ $\neg(\neg P \vee Q)\vee (P \wedge Q)$ （公式$E_{11}$）

​ $(\neg \neg P\wedge \neg Q)\vee(P \wedge Q)$ （底·摩根定律）

​ $(P\wedge \neg Q) \vee (P\wedge Q)$ （对合律）

​ $P\wedge(\neg Q \vee Q)$ （分配律）

​ $P\wedge T$ （否定律/互补律）

​ $P$

​ 所以，左边等于右边

证毕

### 性质

1.自反性：对任何命题公式A，都有$A \iff B$

2.对称性：若$A \iff B$，则$B \iff A$

3.传递性：若$A\iff B且B \iff C,则有A \iff C $

---

## 4.重言式/矛盾式/可满足的

### 重言式

> 一个**命题公式**的**真值永远是T**，就称作重言式，或永真式。若命题公式$A \iff T$，则为重言式。

也就是说，如果一个命题公式，在它的任意解释下，其真值永远为真。例如：$\neg P \vee P$

| P | $\neg P$ | $\neg P \vee P$ |
| :---: | :---: | :---: |
| T | F | T |
| F | T | T |

### 矛盾式

> 一个**命题公式**的**真值永远为**F，就称做矛盾式，或永假式。若命题公式$A \iff F$，则为矛盾式。

也就是说，一个命题公式，无论其命题变元取任何值，其真值永远为假。例如：$\neg P \wedge P$

| P | $\neg P$ | $\neg P \wedge P$ |
| :---: | :---: | :---: |
| T | F | F |
| F | T | F |

### 可满足的

> 一个**命题公式**，其真值**可能**为T，**也可能**为F，就称做可满足的。

次要

- 两个重言式的合取还是重言式
- 一个重言式对同一分量，用任何合成公式置换，还是重言式

---

## 5.蕴含

> 当且仅当$P \to Q$是重言式，称作P蕴含Q，记作$P \Longrightarrow Q$。即 若$P \to Q \iff T$，则$P\Longrightarrow Q$。

重言蕴含式的两种基本证明方法：

观察$P \to Q$的真值表，若$P\to Q$为永真式，那么就不会出现列表第三行真值为假的情况。

| P | Q | $P \to Q$ |
| :---: | :---: | :---: |
| T | T | T |
| F | T | T |
| <u>T</u> | <u>F</u> | <u>F</u> |
| F | F | T |

### 基本证明方法

于是，有以下两种证明方法：

> 1.假设前件P为真，如果能在此假设下能推出后件Q也为真，则$P\Longrightarrow Q$成立。

例：求证$P\wedge (P\to Q) \Longrightarrow Q$

​ 证明：设$P\wedge (P\to Q)$为真，则P为真， $P \to Q$也为真，则Q亦为真。

​ 于是$P\wedge (P\to Q) \Longrightarrow Q$成立。

证毕

---

> 2.假设后件Q为假，如果能在此假设下推出前件P也为假，则$P\Longrightarrow Q$成立。

例：求证$((A\wedge B)\to C)\wedge \neg D \wedge (\neg C \vee D) \Longrightarrow \neg A \vee \neg B$

​ 证明：设$\neg A \vee \neg B$为F。

​ 则$\neg A,\neg B$为F，$A,B$就为T。

​ 因为前件中，C和D的真值不知道，所以分情况讨论。

​ 第一种情况：

​ 若C为F，则$(A\wedge B)\to C$就为F，那么$((A\wedge B)\to C)\wedge \neg D$也是F，则$((A\wedge B)\to C)\wedge \neg D \wedge (\neg C \vee D)$亦为F。

​ 所以$((A\wedge B)\to C)\wedge \neg D \wedge (\neg C \vee D) \Longrightarrow \neg A \vee \neg B$成立。

​ 证毕

---

​ 第二种情况：

​ 若C为T，则需要再去讨论D，①若D此时为T，则$\neg D$为F。此时$((A\wedge B)\to C)\wedge \neg D $就是F，

​ 则$((A\wedge B)\to C)\wedge \neg D \wedge (\neg C \vee D)$则为F。

​ 所以$((A\wedge B)\to C)\wedge \neg D \wedge (\neg C \vee D) \Longrightarrow \neg A \vee \neg B$成立。

​ 证毕

​ 在C为T的情况下，再讨论D为F的情况。②若D此时为F，则$\neg D$为T，那么$((A\wedge B)\to C)\wedge \neg D$也为T，

​ 此时式子变成了：$T\wedge (\neg C \vee D)$。又因为C为T，所以$\neg C$为F，则$\neg C \vee D$就为F，于是$T\wedge F$为F，

​ 那么$((A\wedge B)\to C)\wedge \neg D \wedge (\neg C \vee D)$便为F。

​ 所以$((A\wedge B)\to C)\wedge \neg D \wedge (\neg C \vee D) \Longrightarrow \neg A \vee \neg B$成立。

​ 证毕

---

### 十四大蕴含式

1. $P \wedge Q \Longrightarrow P$ $P \wedge Q \Longrightarrow Q$
2. $P \Longrightarrow P \wedge Q$
3. $Q \Longrightarrow P \wedge Q$
4. $\neg P \Longrightarrow P \to Q$ （3的变形）
5. $Q \Longrightarrow P \to Q$ （4的变形）
6. $\neg (P \to Q) \Longrightarrow P$ （1的变形）
7. $\neg (P \to Q) \Longrightarrow \neg Q$ （2的变形）
8. $P \wedge (P \to Q) \Longrightarrow Q$
9. $\neg Q \wedge (P \to Q) \Longrightarrow P$
10. $\neg P \wedge (P \vee Q) \Longrightarrow Q$
11. $(P \to Q) \wedge (Q \to R) \Longrightarrow P \to R$
12. $(P \vee Q) \wedge (P \to R) \wedge (Q \to R) \Longrightarrow R$
13. $(P \to Q) \wedge (R \to S) \Longrightarrow (P \wedge R) \to (Q \wedge S)$
14. $(P \longleftrightarrow Q) \wedge (Q \longleftrightarrow R) \Longrightarrow (P \longleftrightarrow R)$ 注：以上蕴含式均可使用“基本证明方法”来证明。

### 性质

1. 自反性：对任何命题公式A，都有$A \Longrightarrow A$
2. 传递性：若$A \Longrightarrow B$且$B \Longrightarrow C$，则有$A \Longrightarrow C$
3. 反对称性：若$A \Longrightarrow B$且$B \Longrightarrow A$，则$A \Leftrightarrow B$
4. 若$A \Longrightarrow B$且$A \Longrightarrow C$，则有$A \Longrightarrow B \wedge C$
5. 若$A \Longrightarrow B$且$C \Longrightarrow B$，则有$A \vee C\Longrightarrow B$

### 定理

> P,Q为任意两个命题，$P \iff Q$的充要条件（当且仅当 $iff$）是$P \Longrightarrow Q$且$Q \Longrightarrow P$。

---

## 6.对偶式

> 在一个只含有联结词$\neg \wedge \vee$的公式A中，将$\wedge$换成$\vee$，将$\vee$换成$\wedge$，T换成F，F换成T，其余部分不变，得到另一个公式$A^*$，称A与$A^*$互为对偶式。

例：

$(P\vee Q)\wedge R$ 的对偶式为 $(P\wedge Q)\vee R$

### 定理

1.

> $A \iff B$ ，$A^* \iff B^*$

2.

> 令$A(P_1,P_2,…,P_n)$是一个只含有联结词$\neg \wedge \vee$的命题公式，则$\neg A(P_1,P_2,…,P_n) \iff A^*(\neg P_1,\neg P_2,…,\neg P_n)$。

此定理可以反复用底·摩根定律证明。

**推论**

> $A(\neg P_1,\neg P_2,…,\neg P_n \iff \neg A^*(P_1,P_2,…,P_n) $

---

## 7.其他联结词

1.不可兼析取 $P\bigtriangledown Q$ “异或”

> 在P与Q的真值不相同时，$P \bigtriangledown Q$的真值为T。“异”表示不同，所以不同为真，相同为假。

$P\bigtriangledown Q \iff \neg (P\leftrightarrow Q)$

| P | Q | $P \bigtriangledown Q$ |
| :---: | :---: | :---: |
| T | F | T |
| F | T | T |
| T | T | F |
| F | F | F |

2.条件否定 $P\underrightarrow{c} Q$

> 当且仅当P为T,Q为F时，$P\underrightarrow{c} Q$为T。也就是说，当前件为真，后件为假，$P\underrightarrow{c} Q$为真。条件否定成立，则真值为T。

$P\underrightarrow{c} Q \iff \neg (P \to Q)$

| P | Q | $P\underrightarrow{c} Q$ |
| :---: | :---: | :---: |
| T | F | T |
| F | T | F |
| T | T | F |
| F | F | F |

3.与非 $P\uparrow Q$

> 当且仅当P与Q为T时，$P\uparrow Q$为F。其他情况均为T。

$P\uparrow Q \iff \neg(P\wedge Q)$

$P\uparrow Q \iff \neg P$

$(P\uparrow Q) \uparrow (P\uparrow Q) \iff P\wedge Q$

$(P\uparrow P) \uparrow (Q\uparrow Q) \iff P\vee Q$

| P | Q | $P\uparrow Q$ |
| :---: | :---: | :---: |
| T | F | T |
| F | T | T |
| T | T | F |
| F | F | T |

4.或非 $P\downarrow Q$

> 当且仅当P与Q为F时，$P \downarrow Q$为T。其他情况均为F。

$P\downarrow Q \iff \neg(P\vee Q)$

$P\downarrow P \iff \neg P$

$(P\downarrow Q)\downarrow (P\downarrow Q)\iff P\vee Q$

$(P\downarrow P)\downarrow(Q\downarrow Q)\iff P\wedge Q$

| P | Q | $P\downarrow Q$ |
| :---: | :---: | :---: |
| T | F | F |
| F | T | F |
| T | T | F |
| F | F | T |

---

## 8.联结词组（完备集）

> ${\neg,\wedge,\vee,\to,\leftrightarrow}$，${\neg,\wedge,\vee}$

### 最小联结词组

> ${\neg,\vee}$，${\neg,\wedge}$，${\uparrow}$，${\downarrow}$
>
> 结合**德摩根律**和**条件命题等价式**, 可以将**任何公式**化成**只含**有**最小联结词组**的形式

---

## 9.范式

### 合取范式

> 形如$A_1 \wedge A_2 \wedge … \wedge A_n(n\ge 1)$
>
> 其中每个项$A_i$都是**命题变元**或其**否定形式**的**析取式**，称该公式为A的合取范式。

如下：

$(P \vee Q) \wedge (\neg Q) \wedge (\neg P \vee \neg Q \vee R)$

括号内都是析取”$\vee$”或非”$\neg$”式，括号外都是合取”$\wedge$”式，这样的式子式合取范式。

### 析取范式

> 形如$A_1 \vee A_2 \vee … \vee A_n(n\ge 1)$
>
> 其中每个项$A_i$都是**命题变元**或其**否定形式**的**合取式**，称该公式为A的析取范式。

如下：

$(P \wedge Q \wedge R \wedge S) \vee (P) \vee (R) \vee (Q \wedge \neg R \wedge \neg S)$

括号内都是合取$” \wedge “$或非$”\neg”$式，括号外都是析取$”\vee”$式，这样的式子是析取范式。

### 写法

1. 去掉”$\to$和”$\leftrightarrow$”
2. 将非”$\neg$”移到命题变元前。用公式：$\neg A (P_1,P_2,…,P_n) \iff A^*(\neg P_1,\neg P_2,…,\neg P_n)$
3. 用分配律，幂等律等公式进行整理，使之称为所要求的形式。

---

## 10.小项

> $n$个命题**变元**的**合取式**，其中每个变元必出现且仅出现一次（以**本身**或**否定形式**出现），称作布尔合取，也称作小项。

例如：含有两个命题变元$(P,Q)$的小项 $P\wedge Q,P\wedge \neg Q,\neg P\wedge Q,\neg P\wedge \neg Q$

> 若有$n$个变元，则有$2^n$个小项。例如上面有2个变元，则有$2^2=4$个小项。

### 小项编码

> 1. 含有$n$个变元的小项的角标用$n$位二进制码表示
> 2. 变元按字母次序排列
> 3. 用1表示变元本身，0表示其否定
> 4. 小项用$m$表示

例如：

$m_{00} \iff \neg P \wedge \neg Q$

$m_{01} \iff \neg P \wedge Q$

$m_{10} \iff P\wedge \neg Q$

$m_{11} \iff P\wedge Q$

$m_{101} \iff P\wedge \neg Q \wedge R$

等等…

一个命题公式有P和Q两个变元，那么他的小项就有4个。

|  |  |  | $m_{11}$ | $m_{10}$ | $m_{01}$ | $m_{00}$ |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: |
|  | **P** | **Q** | $P\wedge Q$ | $P\wedge \neg Q$ | $\neg P\wedge Q$ | $\neg P\wedge \neg Q$ |
| 11 | T | T | **T** | F | F | F |
| 10 | T | F | F | **T** | F | F |
| 01 | F | T | F | F | **T** | F |
| 00 | F | F | F | F | F | **T** |

> 每个小项当且仅当其**赋值**和**编码相同**时，其真值位T，其余$2^n-1$组赋值，均使该小项真值为F。

也可以这么表示，用1表示变元本身，0表示其否定。

| P,Q | $P\wedge Q$ | $P\wedge \neg Q$ | $\neg P \wedge Q$ | $\neg P \wedge \neg Q$ |
| :---: | :---: | :---: | :---: | :---: |
| 真值 | T,T | T,F | F,T | F,F |
| 编码 | 11 | 10 | 01 | 00 |
| 表示 | $m_{11}$ | $m_{10}$ | $m_{01}$ | $m_{00}$ |
| 十进制 | $m_3$ | $m_2$ | $m_1$ | $m_0$ |

### 性质

> 任何两个不同小项的合取都为F，$m_i \wedge m_j \iff F$
>
> 所有小项的析取式为永真式，记作：$\displaystyle\sum_{i=0}^{2n-1} mi \iff m_0 \vee m_1 \vee m_2 \vee ... \vee_{2n-1} \iff T$

---

## 11.主析取范式

> 若一个命题公式的析取范式为$A_1 \vee A_2 \vee … \vee A_n(n≥1)$，其中**每个**$A_i(i=1,2,…,n)$都是小项，则称之为该命题公式的主析取范式。

### 求法

#### 补全法

(此处为非考内容，考试过后再补）

1. 先写出给定公式的析取范式 $A_1 \vee A_2 \vee … \vee A_n$
2. 然后把每一项都变成小项，为使每个$A_i$都变成小项，对缺少变元的项$A_i$要补全变元，比如缺变元R，就用”$\wedge (R\vee \neg R)$”的形式补R。
3. 用分配律等公式加以整理。

例：求$P\to Q$的主析取范式

略……

#### 真值表法

（用于考试）

1. 列出给定公式的真值表
2. 找出该公式真值表中**每个为”T”行的赋值**所**对应的小项**
3. 用$\vee$连接上述小项即可

例：求$(P\vee Q)\to (P\leftrightarrow Q)$的主析取范式

| P | Q | $P\vee Q$ | $P \leftrightarrow Q$ | $(P\vee Q)\to (P\leftrightarrow Q)$ |
| :---: | :---: | :---: | :---: | :---: |
| 0 | 0 | F | T | **T** |
| 0 | 1 | T | F | F |
| 1 | 0 | T | F | F |
| 1 | 1 | T | T | **T** |

主析取范式：$(P\vee Q)\to (P\leftrightarrow Q) \iff m_{00} \vee m_{11} \iff (\neg P\wedge \neg Q)\vee (P\wedge Q) \iff M_0 \vee M_3\iff \sum_{0,3}$

**定理：**

> 在真值表中，一个**使公式的真值**为T的**赋值**所对应的**小项的合取**，即为此公式的主析取范式。

#### 总结

> **析取范式**每个项都是命题变元或其否定的**合取式**，$n$个命题变元（出现且仅一次）的合取式就是小项，**小项**的**析取**就是主析取范式

---

## 12.大项

> $n$个命题变元的**析取式**，其中每个变元必出现且仅出现一次（以**本身**或**否定形式**出现），称做布尔析取，也称作大项。

例如：含有两个命题变元$(P,Q)$的大项 $P\vee Q,P\vee \neg Q,\neg P\vee Q,\neg P\vee \neg Q$

> 若有$n$个变元，则有$2^n$个大项。

### 大项编码

> 与小项正好相反！0代表变元本身，1代表变元的否定
>
> 大项用$M$表示

例如：

$M_{00} \iff P\vee Q$

$M_{01} \iff P \vee \neg Q$

$M_{10} \iff \neg P\vee Q$

$M_{11} \iff \neg P\vee \neg Q$

$M_{101} \iff \neg P\vee Q \vee \neg R$

等等…

显然$M_i \iff \neg m_i$

例：$M*{011} \iff P\vee \neg Q \vee \neg R \iff \neg(\neg P \wedge Q\wedge R) \iff \neg m*{011}$

|  |  |  | $M_{11}$ | $M_{10}$ | $M_{01}$ | $M_{00}$ |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: |
|  | **P** | **Q** | $P\vee Q$ | $P\vee \neg Q$ | $\neg P\vee Q$ | $\neg P\vee \neg Q$ |
| 11 | F | F | **F** | T | T | T |
| 10 | F | T | T | **F** | T | T |
| 01 | T | F | T | T | **F** | T |
| 00 | T | T | T | T | T | **F** |

> 每个大项**当且仅当**其**赋值**与**编码**相同时，其真值为F。其余$2^n-1$组赋值均使该大项的真值为T。

也可以这么表示，0表示变元本身，1表示其否定

| P,Q | $P\vee Q$ | $P\vee \neg Q$ | $\neg P \vee Q$ | $\neg P \vee \neg Q$ |
| :---: | :---: | :---: | :---: | :---: |
| T,T | T,T | T,F | F,T | F,F |
| 编码 | 00 | 01 | 10 | 11 |
| 表示 | $m_{00}$ | $m_{01}$ | $m_{10}$ | $m_{11}$ |
| 十进制 | $m_0$ | $m_1$ | $m_2$ | $m_3$ |

### 性质

> 任何两个大项的析取都为T。$M_i \vee M_j \iff T(i \ne j)$
>
> 所有大项的合取式为永假式，记作$\displaystyle\Pi _{i=0}^{2n-1}M_i \iff M_0 \wedge M_1 \wedge ... \wedge M_{2n-1} \iff F$

---

## 13.主合取范式

> 若一命题公式的合取范式为$A_1 \wedge A_2 \wedge … \wedge A_n(n≥1)$，其中**每个**$A_i(i=1,2,…,n)$都是大项，则称之为该命题公式的主合取范式。

### 求法

#### 补全法

（非考点…考后补齐）

1. 写出给定公式的合取范式，$A_1 \wedge A_2 \wedge … \wedge A_n$
2. 然后把每一项都变成大项，为使每个$A_i$都变成大项，对缺少变元的项$A_i$要补全变元，比如缺变元R，就用”$\vee (R\wedge \neg R)$”的形式补R。
3. 用分配律等公式加以整理。

例：$(P\to Q)\to R$的主合取范式

略……

#### 真值表法

（考点内容）

1. 列出给定公式的真值表
2. 找到该公式真值表中每个为”F”行的赋值所对应的大项。
3. 用”$\wedge$”连接上述大项即可。

例：求$(P\vee Q)\to (P\leftrightarrow Q)$的主合取范式

| P | Q | $P\vee Q$ | $P\leftrightarrow Q$ | $(P\vee Q)\to (P\leftrightarrow Q)$ |
| :---: | :---: | :---: | :---: | :---: |
| 0 | 0 | T | T | T |
| 0 | 1 | T | F | F |
| 1 | 0 | T | F | F |
| 1 | 1 | F | T | T |

主合取范式：$(P\vee Q)\to (P\leftrightarrow Q) \iff M_{01} \wedge M_{10} \iff (P \vee \neg Q) \wedge(\neg P\vee Q) \iff M_2 \wedge M_1 \iff \Pi_{1,2}$

**定理**

> 在真值表中，一个**使公式的真值**为F的**赋值**所对应的**大项的析取**，即为此公式的主合取范式。

#### 总结

> **合取范式**每个项都是命题变元或其否定的**析取式**，$n$个命题变元（出现且仅一次）的析取式就是大项，**大项**的**合**取就是主合取范式。

---

## 14.有效结论

> 当且仅当$A\to C$为一个重言式（永真式），即$A\Longrightarrow C$，称C是A的有效结论。

---

## 15.命题逻辑的推理

> 假设**若干前**提成立，使用一些公认的**规则**，得到一个**有效结论**，这个**过程**就叫推理。

推理的过程就是证明**永真蕴含式**的过程。

令$H_1,H_2,…,H_n$是已知的命题公式（前提），若有$H_1 \wedge H_2 \wedge …\wedge H_n \Longrightarrow C$，则称C是$H_1,H_2,…,H_n$的有效结论，简称结论。

**推理方法：**

1. 真值表法（憨憨方法）
2. 直接法 P规则：引入前提（在推理过程中，可以随时引入前提） T规则：引入结论（在推理过程中，如果前面有**一个或几个**公式**重言蕴含公式S**，则可将S纳入推理过程中），也就是使用公认的等价式，蕴含式。
3. 间接法：条件论证，反证法

### 直接推理

> 直接推理就是由一组前提，利用**P规则**，**T规则**直接推演得到有效结论的方法。**I**代表使用了**蕴含式**，**E**代表使用了**等价式**。

例：求证$P\to Q,Q\to R,P \Longrightarrow R$

分：有三个前提，用来证明是否蕴含R这个结论

| 序号 | 前提或结论 | 注释列 |
| :---: | :---: | :---: |
| $(1)$ | P | P$(引入前提)$ |
| $(2)$ | $P\to Q$ | P |
| $(3)$ | Q | $T(1)(2)I$（得到结论） |
| $(4)$ | $Q\to R$ | P |
| $(5)$ | R | $T(3)(4)I$ |

### 间接推理(非考点)

#### CP规则

> 如果$H_1\wedge H_2\wedge…\wedge H_n\wedge R \Longrightarrow S$，则$H_1\wedge H_2\wedge…\wedge H_n \Longrightarrow R\to S$。

证明：因为$H_1\wedge H_2\wedge …\wedge H_n\wedge R \Longrightarrow S$，则$(H_1\wedge H_2\wedge …\wedge H_n\wedge R)\to S$是永真式。

而$(H_1\wedge H_2\wedge …\wedge H_n\wedge R)\to S $

$\iff \neg(H_1\wedge H_2\wedge …\wedge H_n\wedge R)\vee S $

$\iff \neg(H_1\wedge H_2\wedge …\wedge H_n)\vee (\neg R\vee S)$

$\iff (H_1\wedge H_2\wedge …\wedge H_n)\to (R\to S)$

所以$(H_1\wedge H_2\wedge …\wedge H_n)\to (R\to S)$是永真式

即$(H_1\wedge H_2\wedge …\wedge H_n)\Longrightarrow(R\to S)$，定理得证。

例：$P\to (Q\to S),\neg R\vee P,Q\Longrightarrow R\to S$

证明：

| $(1)$ | $R$ | $P$（附加前提） |
| :---: | :---: | :---: |
| $(2)$ | $\neg R \vee P$ | P |
| $(3)$ | $P$ | $T(1)(2)I$ |
| $(4)$ | $P\to (Q\to S)$ | P |
| $(5)$ | $Q\to S$ | $T(3)(4)I$ |
| $(6)$ | $Q$ | P |
| $(7)$ | $S$ | $T(5)(6)I$ |
| $(8)$ | $R\to S$ | CP |

证毕。

#### 反证法

> 若要证明$H_1,H_2,…,H_n \Longrightarrow C$，只要证明${H_1,H_2,…,H_n,\neg C}$是不相容的即可。

---

> 相容定义：设$H_1,H_2,…,H_n$是命题公式，$P_1,P_2,…,P_m$是公式中的命题变元。如果对$P_1,P_2,…,P_m$，至少有一组赋值使得$H_1\wedge H_2\wedge…\wedge H_n$的真值为T，则称公式集合${H_1,H_2,…,H_n}$是相容的（也称是一致的）。
>
> **不相容定义：**如果对$P_1,P_2,…,P_m$的每一组赋值，都使得$H_1\wedge H_2\wedge…\wedge H_n$的真值为F，则称公式集合${H_1,H_2,…,H_n}$是不相容的（也称是不一致的）。

即：若要证明$H_1,H_2,…,H_n \Longrightarrow C$，只要证明$H_1\wedge H_2\wedge…\wedge H_n \wedge\neg C$是个矛盾式即可。

**定理**

> 若$H_1\wedge H_2\wedge…\wedge H_n \wedge\neg C$是个矛盾式，则$H_1,H_2,…,H_n \Longrightarrow C$成立。

证明：

设$H_1\wedge H_2\wedge…\wedge H_n \wedge\neg C$是个矛盾式，则$\neg(H_1\wedge H_2\wedge…\wedge H_n \wedge\neg C)$是永真式。而

​ $\neg(H_1\wedge H_2\wedge…\wedge H_n \wedge\neg C)$

$\iff \neg(H_1\wedge H_2\wedge…\wedge H_n) \vee C$

$\iff (H_1\wedge H_2\wedge…\wedge H_n) \to C$

于是$(H_1\wedge H_2\wedge…\wedge H_n) \to C$是一个永真式。

所以$(H_1\wedge H_2\wedge…\wedge H_n) \Longrightarrow C$

证毕。

略…….
