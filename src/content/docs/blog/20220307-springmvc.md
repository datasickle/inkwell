---
title: SpringMVC
date: 2022-03-07T15:41:00+08:00
tags: ["Java", "SpringMVC"]
excerpt: "跟着教程过一遍 SpringMVC：环境配置、@RequestMapping、请求参数、域对象、视图、RESTFul、HttpMessageConverter、上传下载、拦截器、异常处理，一路记到执行流程。"
draft: false
---

## 一、简介

### 1. 什么是MVC？

MVC是软件架构的一种思想及方式，把软件分为模型(Model)，视图(View)，控制器(Controller)三层

**模型层(Model)：**指javaBean，是处理数据层

* javaBean有两类：
  * 1. 实体类Bean，指用来存储业务数据的类，如经典的pojo包下的User类。
    2. 业务处理Bean，指用来专门处理数据访问和业务逻辑的类，如Dao和Service层及其实现类。

**视图层(View)**：指页面，如HTML或JSP以及其他页面，主要用来与用户进行交互和展示处理好的数据。

**控制层(Controller)：** 指Servlet，是为了接收用户从视图层发过来的请求和返回响应，根据请求让相应的模型层处理数据，模型层处理好之后将数据返回。

#### 1.1 MVC流程

![图 1](/images/20220228-01.png)

### 2. 什么是SpringMVC？

SpringMVC是Spring框架中的一员。

既然叫SpringMVC，那就是来处理Web工程的东西。它是Spring为表述层开发提供的一整套解决方案。二表述层框架的迭代经历了Strust, WebWork, Sturst2等，最终到了而今的SpringMVC。

#### 2.1 三层架构

即：表述层、业务逻辑层、数据访问层，表述层表示前端页面和后端Servlet。

#### 2.2 SpringMVC的特点

1. 与IOC容器无缝对接。
2. 基于原生Servlet，用**前端控制器DispatcherServlet**对请求和响应统一处理。
3. 代码简洁、提升效率。
4. 性能强大。
5. 内部组件化程度高，可插拔式组件，用什么就配置什么。

------

## 二、配置SpringMVC开发环境

### 2.1 导入依赖

```xml
<dependencies>
    <dependency>
        <groupId>org.springframework</groupId>
        <artifactId>spring-webmvc</artifactId>
        <version>5.3.15</version>
    </dependency>

    <dependency>
        <groupId>log4j</groupId>
        <artifactId>log4j</artifactId>
        <version>1.2.17</version>
    </dependency>

    <dependency>
        <groupId>javax.servlet</groupId>
        <artifactId>javax.servlet-api</artifactId>
        <version>4.0.1</version>
        <scope>provided</scope>
    </dependency>

    <dependency>
        <groupId>org.thymeleaf</groupId>
        <artifactId>thymeleaf-spring5</artifactId>
        <version>3.0.15.RELEASE</version>
    </dependency>
</dependencies>
```

### 2.2 配置web.xml

注册SpringMVC的前端控制器**DispatcherServlet**

#### 2.2.1 默认配置方式

此配置作用下，SpringMVC的配置文件默认为与WEB-INF下，默认名称为<servlet-name>-servlet.xml，例如，以下配置所对应SpringMVC的配置文件位于WEB-INF下，文件名为SpringMVC-servlet.xml。

```xml
<!--配置SPringMVC的前端控制器，对浏览器发送的请求统一进行处理。-->
<servlet>
    <servlet-name>springMVC</servlet-name>
    <servlet-class>org.springframework.web.servlet.DispatcherServlet</servlet-class>
</servlet>

<!--配置servlet映射-->
<servlet-mapping>
    <!--这里引用上面配好的servlet-->
    <servlet-name>springMVC</servlet-name>
    <!--设置springMVC的核心控制器所能请求的请求路径。
    /所匹配的请求可以是/login或.html或.js或.css方式的请求路径。
    但/无法匹配.jsp请求路径的请求-->
    <url-pattern>/</url-pattern>
</servlet-mapping>
```

#### 2.2.2 扩展配置方式

我们可以通过**init-param**这个**初始化参数**的标签来设置SPringMVC的配置文件和名称，并通过**load-on-startup**标签设置**前端控制器DispatcherServlet**的初始化时间。

我们现在resources下创建一个applicationContext.xml的文件，这个文件就是之后配置SpringMVC的文件

![图 2](/images/20220228-02.png)

```xml
<!--配置SpringMVC的前端控制器，对浏览器发送的请求统一进行处理。-->
<servlet>
    <servlet-name>springMVC</servlet-name>
    <servlet-class>org.springframework.web.servlet.DispatcherServlet</servlet-class>
    <!--初始化，配置SpringMVC配置文件的位置和名称-->
    <init-param>
        <param-name>contextConfigLocation</param-name>
        <param-value>classpath:springMVC.xml</param-value>
    </init-param>
    <!--将我们的前端控制器初始化时间从访问网址时初始化，提前到启动服务器时就初始化-->
    <load-on-startup>1</load-on-startup>
</servlet>

<!--配置servlet映射-->
<servlet-mapping>
    <!--这里引用上面配好的servlet-->
    <servlet-name>springMVC</servlet-name>
    <!--设置springMVC的核心控制器所能请求的请求路径。
    /所匹配的请求可以是/login或.html或.js或.css方式的请求路径。
    但/无法匹配.jsp请求路径的请求-->
    <url-pattern>/</url-pattern>
</servlet-mapping>
```

### 2.3 创建请求控制器

前端控制器对浏览器发送的请求进行了统一的处理，但是具体的请求有不同的处理过程，因此需要创建处理请求的类，也就是请求控制器。

请求控制器中的每一个处理请求的方法，被称为**控制器方法**。

因为SpringMVC的控制器由普通的java类担任，因此需要给该类添加**@Controller注解**，将其标识为一个控制层组件，这样Spring的IOC容器就可以管理该类，至此，SpringMVC才能够识别控制器的存在。

我们所需要的数据已经在前端控制器中获取过了，所以我们只需要创建方法，然后通过SpringMVC中的方法，匹配到该类中的方法，那么该方法就是来处理请求的方发。

![图 3](/images/20220228-03.png)

开启注解扫描。

![图 4](/images/20220228-04.png)

而后配置thymeleaf视图解析器，若我们的视图名称是符合条件的话，就会被视图解析器解析，找到相对应的页面，而后跳转。

![图 5](/images/20220228-05.png)

```xml
<!--配置Thymeleaf视图解析器-->
<bean id="viewResolver" class="org.thymeleaf.spring5.view.ThymeleafViewResolver">
    <property name="order" value="1"/><!--设置视图解析器优先级，所以代表视图解析器可配置多个-->
    <property name="characterEncoding" value="UTF-8"/><!--解析视图时所用到的字符集编码-->
    <property name="templateEngine"><!--模板引擎-->
        <bean class="org.thymeleaf.spring5.SpringTemplateEngine"><!--用到了SpringTemplateEngine模板引擎-->
            <property name="templateResolver"><!--给pringTemplateEngine模板引擎配置模板解析器-->
                <bean class="org.thymeleaf.spring5.templateresolver.SpringResourceTemplateResolver"><!--配置模板解析器-->
                    <!--视图前缀-->
                    <property name="prefix" value="/WEB-INF/templates"/>
                    <!--视图后缀-->
                    <property name="suffix" value=".html"/>
                    <property name="templateMode" value="HTML5"/><!--模板模型就是HTML5-->
                    <property name="characterEncoding" value="UTF-8"/><!--页面编码-->
                </bean>
            </property>
        </bean>
    </property>
</bean>
```

### 2.4 创建控制器方法

我们在/WEB-INF/templates下有一个html页面。

![图 6](/images/20220228-06.png)

其中仅有一个标签。

![图 7](/images/20220228-07.png)

那么我们该怎么访问到这个html页面呢？我们访问页面的流程应该是这样：发送请求---请求被前端控制器接收---前端控制器去控制器方法中找对应的方法---找到后将return的字符串交给视图解析器解析---视图解析器给字符串加上前缀和后缀---跳转到指定页面。

所以目前我们还缺一个控制器方法，控制器方法写在请求控制器中。

控制器方法都要有String类型的返回值，方法名随意，返回的字符串就是我们的视图名称，即页面文件名。

给控制器方法加上@RequestMapping注解，该注解会将我们的请求和控制器方法做一个映射，括号中的参数就是请求路径。这里填/，表示上下文路径，即服务器开启时发送的第一个请求，就会执行这个方法，然后跳转到index界面。

![图 8](/images/20220228-08.png)

当返回了视图名称，会被视图解析器解析，给视图名称加上前缀和后缀，就能跳转到指定页面了。

![图 9](/images/20220228-15.png)

### 2.5 访问指定页面

我们有如下一个超链接，我们知道，请求链接一般得写绝对路径，可上下文路径是会变化的，我们该怎么动态获取上下文路径呢？

这里就要用到thymeleaf的语法了。使用thymeleaf语法，得先导入依赖。我们已经导入过了。而后在指定的html页面头文件中，加入thymeleaf的约束。

![图 10](/images/20220228-09.png)

而后使用th:href，表示该请求链接会被thymeleaf所解析。将我们的路径写在@{}中，这样thymeleaf就会动态地给括号中的路径添加上下文路径。

![图 11](/images/20220228-12.png)

我们有了请求链接，该链接要去target页面，所以我们得有个target页面。

![图 12](/images/20220228-10.png)

然后去写对应的控制器方法，使用注解@RequestMapping来与请求地址/target对应，返回target字符串。

![图 13](/images/20220228-11.png)

点击访问

![图 14](/images/20220228-14.png)

![图 15](/images/20220228-13.png)

### 2.6 总结

1. 浏览器发送请求
2. 若请求地址符合前端控制器的url-pattern中的配置参数，那么该请求就会被前端控制器处理。
3. 前端控制器读取SPringMVC的配置文件并初始化，通过扫描组件的方式找到有@Controller注解的请求控制器。
4. 找到请求控制器后，将请求地址和控制器中的@RequestMapping注解的value值进行匹配，若匹配成功，被该注解所标识的控制器方法就是处理该请求的方法。
5. 处理请求的方法需要返回一个String类型的视图名称，该视图名称会被视图解析器解析，加上前缀和后缀组成视图的路径，通过解析器进行渲染，而后**转发**到该视图所对应的页面。

------

## 三、@RequestMapping注解

### 3.1 @RequestMapping注解的功能

顾名思义，@RequestMapping注解的作用就是将请求和处理请求的控制器关联起来，建立映射关系。

SpringMVC接收到指定的请求，就会来找到在映射关系中对应的控制器方法来处理这个请求。

一般来说，该注解都是标识在方法上，为了与请求地址相匹配。而当有两个控制器类中，同时有个方法，是匹配同一个请求地址时，我们发送请求，就会报错，如下。

这里有两个请求类，分别是HelloController和SecondController，这两个请求控制器中，同时存在一个toTarget的方法，且它们的@RequestMapping注解value值完全相同。

![图 16](/images/20220228-16.png)

!![图 17](/images/20220228-17.png)

在这种情况下，当我们点击请求链接，前端控制器接收到该请求并通过，而后加载SpringMVC配置类，通过组件扫描，此时同时扫描到了有@Controller注解的这两个请求控制器，那么接下来要做的就是，把请求地址跟@RequestMapping注解值映射匹配，如果一致，则执行其中的方法。

但问题是，我们两个请求控制类中的@RequestMapping注解值同时与请求地址相匹配，那么就会报错，因为一种请求只能匹配一个请求控制类的方法。

!![图 18](/images/20220228-18.png)

可以看到，已经报错了，原因是匹配到的该方法已经是其中一个类的方法了，无法被另一个控制类所匹配。

也就是说，控制类中方法的@RequestMapping注解值是唯一的！！！

那么要如何让不同的请求路径匹配同一个方法呢？当然只需要修改方法上的@RequestMapping注解值。如下。

!![图 19](/images/20220228-19.png)

然后再把请求路径改成与该注解值一样即可。

!![图 20](/images/20220228-20.png)

### 3.2 @RequestMapping注解的位置

但如果我非要有两个相同注解值的方法怎么办呢？这时候可以把@RequestMapping注解在类上面做个区分。

@RequestMapping注解的位置不仅可以在方法上，还可以在类上。

看RequestMapping类，可以看到其确实可标注在类上。

![图 21](/images/20220228-23.png)

我们知道，当其在方法上时，会映射到相匹配的请求路径上。而当该注解也出现在在类上呢？

很明显，其实是相当于给方法多了个父级目录，也就是说，你点击请求时，请求路径不止要有方法的注解值，还要加上类的注解值，这样才能匹配到相应的方法。如下。

![图 22](/images/20220228-21.png)

我们此时给该类加上了注解，注解值为/test，那么在请求链接里自然也要加上/test，完整请求链接如下。

![图 23](/images/20220228-22.png)

总结：

* @RequestMapping标识一个类：设置映射请求的请求路径初始信息
* @RequestMapping标识一个方法：设置映射请求的请求路径具体信息
* 当给二者都增加@RequestMapping，则应当先访问到初始信息，才能访问到具体信息。

**多个不同注解值的类，他们中的方法注解值可以是相同的。**

### 3.3 @RequestMapping注解的各个属性

@RequestMapping注解有如下几个属性：

![图 24](/images/20220228-24.png)

比较重要的属性是value的method。

![图 25](/images/20220228-25.png)

![图 26](/images/20220228-26.png)

* value：是通过我们当前的请求地址来匹配请求
* method：是通过我们当前的请求方式来匹配请求
* params：是通过我们当前的请求参数来匹配请求
* headers：是通过我们当前的请求头信息来匹配请求

RequestMethod类是个枚举类，里面包含了多个属性。

![图 27](/images/20220228-27.png)

#### 3.3.1 Value()

既然value()属性是个数组类型的，那就是说我们可以定义多个请求地址，将其放在数组里，然后给value赋值。如下。

![图 28](/images/20220228-28.png)

可以看到上面方法的注解类中的value属性有两个请求地址，也就是说，当我们发送这两个请求中的任何一个，那么都能成功匹配并执行toSuccess()中的方法，跳转至success页面。如下，我们有两个链接，一个是/success，一个是/toSuccess。

![图 29](/images/20220228-29.png)

点击跳转。

![图 30](/images/20220228-30.png)

可以看到，两个不同的请求均能与toSuccess()方法匹配，然后前往同一个页面。

![图 31](/images/20220228-31.png)

![图 32](/images/20220228-32.png)

#### 3.3.2 method()

这个属性呢，是和我们提交表单时，里面的method=""是一样的。

![图 33](/images/20220228-33.png)

但是呢，提交表单时，只有两种提交参数可以选择，但其实不止两种，在原生servlet中，当我们自己写一个Servelt类继承HttpServlet类时，复写其方法时，可以看到是有多种方式的。

![图 34](/images/20220228-34.png)

@RequestMapping注解的method属性就是通过请求的请求方式匹配请求映射。

@RequestMapping注解的method属性是一个RequestMethod类型的数组，表示该请求映射能够匹配多种请求方式的请求。

![图 35](/images/20220228-35.png)

我们有如下一个方法，其@RequestMapping注解中有value和method，也就是说，当我们的请求地址满足/testMethod且请求方式是GET方式，才能成功执行这个方法。

![图 36](/images/20220228-36.png)

我们有如下一个表单，请求地址正确，但请求方式是post。

![图 37](/images/20220228-37.png)

若当前的请求地址满足请求映射的value属性，但请求方式不满足method属性，那浏览器就报错405。很明显，显示POST请求不被支持。

![图 38](/images/20220228-38.png)

我们修改表单的提交方式为GET。

![图 39](/images/20220228-39.png)

再次点击，发现跳转成功了。

![图 40](/images/20220228-40.png)

既然method属性也是个数组，那他同样可以配多个请求方式。也就是说，该请求地址，以这两种中的任何一个方式请求，都能通过。

![图 41](/images/20220228-41.png)

**注意：如果不设置method匹配方式，那就不以method为条件，即任何匹配方式都可以。**

**注：文件上传操作不可使用GET请求。**

#### 3.3.3 其他派生注解

1. **对于处理指定请求方式的控制器方法，SpringMVC中提供了@RequestMapping的派生注解**

* 处理get请求的映射：@GetMapping
* 处理post请求的映射：@PostMapping
* 处理put请求的映射：@PutMapping
* 处理delete请求的映射：@DeleteMapping

我们有如下一个方法，给其标注了@GetMapping注解，即表示这是专门处理GET请求的映射，然后给其请求地址值。

![图 42](/images/20220228-42.png)

我们有如下表单，是GET请求的。

![图 43](/images/20220228-43.png)

点击发送请求。

![图 44](/images/20220228-44.png)

成功跳转。

![图 45](/images/20220228-45.png)

**注：常用的请求方式有get, post, put, delete**

但是目前浏览器只 支持get和post，如果在form表单提交时，method设置了其他的请求方式，如put和delete，则按照默认的请求方式get处理。如果要发送put和delete请求，则要通过spring提供的过滤器HiddenHttpMethodFilter，详见restful。

### 3.4 @RequestMapping注解的params属性（了解）

@RequestMapping注解的params属性通过请求的**请求参数**匹配请求映射。

**注：params和value与method属性不一样，我们若在注解上设置了多个params，那么所有的params必须同时满足才能请求成功。**

@RequestMapping注解的params属性是一个字符串类型的数组，可通过四种表达式设置请求参数和请求映射的匹配关系。

![图 46](/images/20220228-46.png)

#### 3.4.1 param

要求请求映射所匹配的请求必须携带param请求参数

我们拥有如下方法。其中给了value值和param值。表示该请求必须携带username和password参数。

![图 47](/images/20220228-47.png)

我们拥有如下请求链接，先不让他携带参数，直接请求。

![图 48](/images/20220228-48.png)

很明显，由于缺乏参数，访问失败。

![图 49](/images/20220228-49.png)

我们给请求链接加上参数，使用thymeleaf语法拼接参数。

![图 50](/images/20220228-50.png)

点击请求链接，可以看到，已经正常访问。

![图 51](/images/20220228-51.png)

#### 3.4.2 !param

param是表示请求中必须携带该参数，而!param表示请求中不能有该参数，否则报错。如下，我们将username改成!username。

![图 52](/images/20220228-52.png)

我们再次点击该链接进行访问。

![图 53](/images/20220228-53.png)

可以看到由于我们的请求地址中携带了username参数，导致请求失败。

![图 54](/images/20220228-54.png)

#### 3.4.3 param=value

即请求地址中携带的参数的值必须与我们设置的值一致，否则访问失败。

![图 55](/images/20220228-55.png)

这是请求连接，参数都一致。

![图 56](/images/20220228-56.png)

访问成功。

![图 57](/images/20220228-57.png)

#### 3.4.3 param!=value

即请求地址中携带的参数必须与我们设置的值不一致，才能访问成功。

![图 58](/images/20220228-58.png)

这是我们的请求链接，然而里面的参数与params处所设置的参数一致。

![图 59](/images/20220228-59.png)

毫无疑问，访问失败。

![图 60](/images/20220228-60.png)

### 3.5 @RequestMapping注解的headers属性

headers的用法和params几乎一模一样，只不过headers是请求头，params是参数。

@RequestMapping注解的headers属性通过请求的请求头信息匹配请求映射。

@RequestMapping注解的headers属性是一个字符串类型的数组，可以通过四种表达式设置请求头信息和请求映射的匹配关系。

![图 61](/images/20220228-61.png)

在页面按F12打开控制台，点击Network，然后进行一次请求，即可看见请求头信息。请求头是以键值对(key-value)的形式出现的。

![图 62](/images/20220228-62.png)

#### 3.5.1 header

要求请求映射所匹配的请求必须携带header请求头信息

#### 3.5.2 !header

要求请求映射匹配的请求不能携带header请求头信息

#### 3.5.3 header=value

要求请求映射所匹配的请求必须携带header请求头信息，且header=value

#### 3.5.4 header!=value

要求请求映射所匹配的请求必须携带header请求头信息，且header!=value

#### 3.5.6 实例

有如下方法，其@RequestMapping中添加了headers注解，要求Host=“localhost:8080”。

![图 63](/images/20220228-63.png)

我们有如下请求链接。

![图 64](/images/20220228-64.png)

点击访问，成功。

![图 65](/images/20220228-65.png)

我们修改端口为8088。

![图 66](/images/20220228-66.png)

再次访问。由于我们改变了端口，导致请求头参数与我们设置的headers参数不一致，所以访问失败。

![图 67](/images/20220228-67.png)

我们将headers参数变成headers = {"Host!=localhost:8080"}，表示只要是Host不等于8080的请求都可以通过。我们目前的端口为8088，所以访问肯定能成功。

![图 68](/images/20220228-68.png)

测试，成功。

![图 69](/images/20220228-69.png)

### 3.6 SpringMVC支持ant风格的路径

ant风格的路径可以认为是一个模糊匹配的功能。

?：表示任意的单个字符

*：表示任意的0个或多个字符

**：表示任意的一层或多层目录

注意：在使用时，只能用/**/xxx的方式。

#### 3.6.1 [?] 表示任意的单个字符

我们拥有如下一个映射方法，其中的注解的value值我们写成了/testA?t，这个问号可以表示任意一个字符。

![图 70](/images/20220301-01.png)

我们拥有如下两条请求链接，一个是/testAnt，一个是/testAot。

![图 71](/images/20220301-02.png)

既然?表示任意字符，那么我们这两条链接应该都能访问成功。

![图 72](/images/20220301-03.png)

![图 73](/images/20220301-04.png)

#### 3.6.2 [*] 表示任意的0个或多个字符

我们拥有如下方法。

![图 74](/images/20220301-05.png)

既然*代表0或多个字符，那我们在请求地址中，A和t的中间，既可以不写任何字符，也可以写很多个字符，都是可以匹配到的。

![图 75](/images/20220301-06.png)

这两条都是可以访问成功的。

![图 76](/images/20220301-07.png)

![图 77](/images/20220301-08.png)

#### 3.6.3 [**] 表示任意的一层或多层目录

我们有如下一个方法。

![图 78](/images/20220301-09.png)

那既然双星可表示任意的一层或多层目录，那我们的请求地址无论前面有多少个目录，都是可以匹配到的，即使一层目录都没有。

![图 79](/images/20220301-10.png)

访问成功。

![图 80](/images/20220301-11.png)

### 3.7 SpringMVC支持路径中的占位符（重点）

原始方式：/deleteUser?id=1 这种就是经典的问号传参，参数跟在问号后

rest方式：/deleteUser/1 而这种就不通过问号，而是将参数用请求路径的方式表示出来

这两种没有谁好谁坏，不分高下，只是风格不同。

请求地址表示我们当前要操作的资源，请求方式表示我们当前操作资源的方式

SpringMVC路径中的占位符常用于restful风格中，当请求路径中将某些数据通过路径的方式传输到服务器中，就可以在相应的@RequestMapping注解的value属性中通过占位符{xxx}表示传输的数据，再通过**@PathVariable**注解，将占位符所表示的数据赋值给控制器方法的形参。

比如我们有如下一个请求地址，在请求路径后面跟了一个id和一个username。

![图 81](/images/20220301-12.png)

我们直接在请求地址后面加了个/，而后写了参数，用这样的方式进行传参，将参数作为我们路径中的一部分。

可这种方法就有了一个问题。跟在请求地址后面的参数，怎么知道将它赋值给谁呢？我们需要在@RequestMapping注解的value值后面用占位符说明，请求地址中，对应位置该放什么东西。

这样子，就知道这个参数传给谁了。那怎么获取到这个参数呢？就得用到**@PathVariable**注解作为方法的参数，这个注释是为了路径中的变量有哪些，这些变量是什么类型的。也就是说，把占位符中的值跟我们的形参进行绑定。这样我们在方法里调形参，就相当于拿到了占位符里的参数值。

![图 82](/images/20220301-13.png)

运行测试。

![图 83](/images/20220301-14.png)

![图 84](/images/20220301-15.png)

------

## 四、SpringMVC获取请求参数

### 4.1 通过ServletAPI获取

将HttpServletRequest作为控制器方法的形参，此时HttpServletRequest类型的参数表示封装了当前请求的请求报文的对象。也就是说，将其作为形参，我们发送请求时，就会被形参中的HttpServletRequest封装成对象，我们只要调该对象的方法即可。

我们有如下链接，其中请求地址后面包括了userame和password这两个参数。

![图 85](/images/20220301-16.png)

有如下控制器方法。我们给其形参request对象。为什么呢？因为我们的请求会被前端控制器所接收并处理，而这里的request对象指的是当前请求，所以请求参数会被封装在request对象中。我们用request.getParameter("参数名")即可获取请求参数。

![图 86](/images/20220301-17.png)

点击测试。

![图 87](/images/20220301-18.png)

成功获取参数。

![图 88](/images/20220301-19.png)

### 4.2 通过控制器方法的形参获取请求参数

既然说了SpringMVC提供了更方便的方式，那究竟是怎样的呢？

首先，我们有如下超链接，用来发送请求，并带了两个参数，分别是name和password。请求到/testParams2这个地址。

![图 89](/images/20220301-20.png)

然后，我们只要在映射方法的形参中写上name和password就行，当请求匹配到了该方法，那么SpringMVC就会自动把我们请求中的参数赋值给方法中的形参。当然，前提是形参名和请求参数名一致，也就是括号里的name，password要和请求路径中的参数名一样。

![图 90](/images/20220301-21.png)

获取成功。

![图 91](/images/20220301-22.png)

若请求参数中出现多个同名的请求参数，可以在形参中设置String数组来接收。如checkbox。

![图 92](/images/20220301-23.png)

我们在形参中定义一个String数组类型的hobbies。

![图 93](/images/20220301-24.png)

在页面中选中其中几个，点击提交。

![图 94](/images/20220301-25.png)

提交成功。

![图 95](/images/20220301-26.png)

成功获取。

![图 96](/images/20220301-27.png)

### 4.3 RequestParam

#### 4.3.1 value属性

在获取请求参数时，要求请求参数名和形参名一致，这样才能自动赋值，可若是不一致怎么办？如下。

这里的请求参数名是user_name，而形参名却是name。这样的话肯定无法自动赋值。

![图 97](/images/20220301-28.png)

我们控制器方法中的形参名是name。

![图 98](/images/20220301-29.png)

点击访问，可以看到虽然参数值跟在地址后面。

![图 99](/images/20220301-30.png)

但我们却没有拿到，就是因为形参名与参数名不一致，无法自动赋值的原因。

![图 100](/images/20220301-31.png)

为了解决这个问题，我们就得用另一个注解@RequestParam，用这个注解将请求参数名和形参名绑定，这样就算名称不一样，也能自动赋值。

![图 101](/images/20220301-32.png)

可以看到，成功获得请求参数。

![图 102](/images/20220301-33.png)

#### 4.3.2 required属性

这个注解@RequestParam不仅有value属性，其中还有个required属性，这个属性默认为true。

![图 103](/images/20220301-34.png)

什么意思呢？当我们给形参名用该注解绑定了请求参数名，那么该注解的required属性是默认为true的，当该属性默认为true，则代表我们的请求参数名，也就是user_name必须传值，如果不传值，则报错。

![图 104](/images/20220301-35.png)

而当我们将required设置为false，那么即使不给user_name传值，也不会出错。

![图 105](/images/20220301-36.png)

简而言之，required参数代表：是否必须传输value所对应的请求参数，默认是true，必须传。

#### 4.3.3 defaultValue属性

这也是@RequestParam的一个属性，表示被该注解修饰的形参，如果没有请求参数给该形参传值，那么defaultValue会把自己的值赋值给该形参。

![图 106](/images/20220301-37.png)

### 4.4 @RequestHeader

@RequestHeader是将请求头信息和控制器方法的形参创建映射关系

@RequestHeader注解一共有三个属性：value, required, defaultValue。基本用法和@RequestParam一致。

比如@RequestParam是把请求参数和形参做映射，而@RequestHeader是把请求头和形参做映射。

#### 4.4.1 value属性

我们有如下一个请求地址，其所携带一个参数user_name='root'。

![图 107](/images/20220301-38.png)

有如下一个控制器方法，我们使用@RequestHeader注解，将我们请求头信息中的Host与形参name绑定。

![图 108](/images/20220301-39.png)

我们发送请求。可以看到，输出的name变成了请求头中的Host的值:localhost:8088。

![图 109](/images/20220301-40.png)

#### 4.4.2 required属性

默认值为true，表示value所对应的请求头信息必须存在，否则为value。

#### 4.4.3 defaultValue属性

如果当前请求头信息不存在，则请求头信息就是defaultValue的值。

### 4.5 @CookieValue

@CookValue是将cookie数据和控制器方法的形参创建映射关系

@CookValue注解也同样有三个属性：value, required, defaultValue。用法和@RequestParam一致。

我们进行一次请求，就能拿到对应的cookies。是以键值对的方式存在。

![图 110](/images/20220301-41.png)

#### 4.5.1 value属性

我们拥有如下链接。

![图 111](/images/20220301-42.png)

拥有如下控制器方法，其中，我们使用@CookiesValue将cookies中的JSESSIONID绑定给了形参的cookies。

![图 112](/images/20220301-43.png)

运行并输出，可以看到已经拿到了对应的值。

![图 113](/images/20220301-44.png)

#### 4.5.2 required属性

默认为true，表示当前请求报文中，必须携带cookie，否则报错。可设置成false，表示当前请求报文中，可不携带cookie。

#### 4.5.3 defaultValue属性

如果当前请求报文中cookie信息不存在，则默认就是所设置的defaultValue的值。

### 4.6 通过实体类型的形参获取请求参数。

在控制器方法的形参位置设置一个实体类类型的形参，此时若浏览器传输的请求参数的参数名和实体类中的属性名一致，那么请求参数就会为此属性赋值。

我们有如下一个实体类User。

![图 114](/images/20220301-45.png)

这是我们的请求链接。其中的参数名与User类的属性名一致。

![图 115](/images/20220301-46.png)

这是我们的控制器方法，直接给形参一个User，当User中的属性名与请求参数中的参数名一致时，SpringMVC会自动将参数赋值给类中的属性。

![图 116](/images/20220301-47.png)

我们输入参数，点击提交。

![图 117](/images/20220301-48.png)

可以看到，参数自动赋值给了user且拿到了参数。

![图 118](/images/20220301-49.png)

### 4.7 处理请求乱码

我们可以通过CharacterEncodingFilter处理获取请求参数乱码。

三大组件：监听器(Listener)→过滤器(Filter)→Servlet，这三个组件是从左到右依次执行的。但监听器是监听servlet启动和销毁的，和servlet一样，只执行一次，所以我们用过滤器来处理乱码问题。当然在SpringMVC里我们不用写这个过滤器，因为它已经帮我们提供好了，我们只需要在web.xml中注册即可。

![图 119](/images/20220301-51.png)

![图 120](/images/20220301-50.png)

我们来看一下CharacterEncodingFilter这个类的源代码。该类有三个属性，分别是String类型的encoding。

boolean类型好的forceRequestEncoding和boolean类型的forceResponseEncoding。其中encoding可为空。

![图 121](/images/20220301-52.png)

我们为encoding属性赋值。

![图 122](/images/20220301-53.png)

当encoding属性被赋值，那么我们所有请求的字符集都会被处理为UTF-8。当然encoding属性可以为空，当为空时，就是默认字符集。

我们再为forceResponseEncoding赋值为true，当该属性为true时，可以看到源代码中，会把我们设置的字符集参数“UTF-8”设置为响应的字符集。

![图 123](/images/20220301-54.png)

![图 124](/images/20220301-55.png)

字符集过滤器整段代码：把请求和响应的字符集都设置成了UTF-8。

![图 125](/images/20220301-56.png)

```xml
<filter>
    <filter-name>CharacterFilter</filter-name>
    <filter-class>org.springframework.web.filter.CharacterEncodingFilter</filter-class>
    <init-param>
        <param-name>encoding</param-name>
        <param-value>UTF-8</param-value>
    </init-param>
    <init-param>
        <param-name>forceResponseEncoding</param-name>
        <param-value>true</param-value>
    </init-param>
</filter>

<filter-mapping>
    <filter-name>CharacterFilter</filter-name>
    <url-pattern>/*</url-pattern><!--对所有请求进行处理-->
</filter-mapping>
```

------

## 五、域对象共享数据

### 5.1 回顾四大域对象

**四大域对象**

* Application/ServletContext
  * 生命周期：服务器的打开至服务器的关闭
* Session
  * 生命周期：一次会话，浏览器开启至浏览器关闭
  * 注意：session中数据的状态跟服务器是否关闭没有任何关系。这里涉及到了session的**钝化**和**活化**。
    * 钝化：即我们在session中存储了一段数据，此时服务器关闭了，但浏览器没关闭，这时我们session中存储的数据就会被序列化后放在我们的磁盘里，这被称为**钝化**。
    * 活化：当服务器重新打开，我们的浏览器还未关闭时，磁盘中序列化的数据会重新被激活，读取到session中，这被称为**活化**。
* Request
  * 生命周期：一次请求，请求开始至请求结束
* PageContext
  * 生命周期：仅在本页面（仅在JSP中有用，指一个JSP页面的范围）

### 5.2 使用ServletAPI向Request域对象共享数据

我们可以使用原生的ServletAPI中的HttpServletRequest来调用其方法向域对象传值。

如下，我们拥有一个链接，可以向/testRequest发送请求。

![图 126](/images/20220301-106.png)

有如下的控制器方法，在形参中给出Servlet原生Request，并使用request.setAttribute()方法，给request域中传值。

![图 127](/images/20220301-58.png)

而后使用thymeleaf的语法解析request域中的值，只要填写request域的key即可。

![图 128](/images/20220301-59.png)

点击访问。

![图 129](/images/20220301-60.png)

成功拿到了request域中的值。

![图 130](/images/20220301-61.png)

### 5.3 使用ModelAndView向Request域对象共享数据

顾名思义，ModelAndView有两层，一是Model模型层，主要用来处理数据，在这里指向域对象中传值，view主要用于设置视图，实现页面跳转。

首先我们拥有如下一个请求链接。

![图 131](/images/20220301-62.png)

然后这是我们的控制器方法。用ModelAndView，它的返回值必须时ModelAndView类型，然后new一个该类的对象，先用对象调方法往域中传对象，然后再设置视图，最后返回该类的对象。

![图 132](/images/20220301-63.png)

点击访问

![图 133](/images/20220301-64.png)

成功获取

![图 134](/images/20220301-65.png)

### 5.4 使用Model向request域对象共享数据

听这名字，其实这个Model就是ModelAndView中的那个Model，这个少了处理视图的方法，更纯粹一些，用法大同小异，如下。

我们有个请求链接。

![图 135](/images/20220301-66.png)

有如下控制器方法，再形参中我们给处Model，然后使用model对象给request域中传值。

![图 136](/images/20220301-67.png)

让页面解析request域中的值。

![图 137](/images/20220301-68.png)

点击访问。

![图 138](/images/20220301-69.png)

成功拿到值。

![图 139](/images/20220301-70.png)

### 5.5 使用Map向request域对象共享数据

我们知道，map时由键值对(key,value)组成的，所以正好符合往域中传值的格式。

我们有如下一段请求链接。

![图 140](/images/20220301-71.png)

有如下控制器方法，在形参位置声明map集合，然后在方法体中使用map.put即可往域中共享数据。

![图 141](/images/20220301-72.png)

页面解析请求域中的值。

![图 142](/images/20220301-73.png)

点击访问。

![图 143](/images/20220301-74.png)

成功获得数据。

![图 144](/images/20220301-75.png)

### 5.6 使用ModelMap向request域对象共享数据

 我们拥有如下请求链接。

![图 145](/images/20220301-76.png)

有如下控制器方法，在形参中声明ModelMap，而后使用modelMap给请求域中传值。

![图 146](/images/20220301-77.png)

页面渲染请求域中数据。

![图 147](/images/20220301-78.png)

点击访问。

![图 148](/images/20220301-79.png)

成功获得数据。

![图 149](/images/20220301-80.png)

### 5.7 Model, ModelMap, Map之间的关系

我们将这三个对象分别输出。

![图 150](/images/20220301-81.png)

可以看到，这三个重写过toString方法的对象输出的格式是一样的

![图 151](/images/20220301-82.png)

那我们有理由相信，这三个对象使用的是同一个类，我们使用反射get一下他们的类名。

![图 152](/images/20220301-83.png)

对象通过反射所到的类，就是真正为它进行实例化的类。可以看到，三个对象的类名都是一样的。

![图 153](/images/20220301-84.png)

我们来看Model这个接口，该接口没有继承其他接口，所以可以说它是我们SpringMVC中操作模型的最顶层的接口。

![图 154](/images/20220301-85.png)

再来看ModelMap，ModelMap继承自LinkedHashMap，而LinkedHashMap继承自HashMap，实现了Map接口，也就是说，ModelMap可以算作是一个Map。

![图 155](/images/20220301-86.png)

![图 156](/images/20220301-87.png)

然后ExtenedModelMap继承自ModelMap，又实现了Model接口。

![图 157](/images/20220301-88.png)

之后BindingAwareModelMap继承了ExtenedModelMap。

![图 158](/images/20220301-89.png)

所以，BindingAwareModelMap算是简介继承了ModelMap且间接实现了Model和Map所以它可以对ModelMap, Model, Map进行实例化，所以这三个东西通过反射得到的类名是一样的。

### 5.8 向session域中共享数据

向session域中共享数据，其实使用原生的ServletAPI更为方便一些。

#### 5.8.1.使用ServletAPI向session域中共享数据

我们有如下请求链接

![图 159](/images/20220301-91.png)

这是控制器方法，在形参处声明一个servlet原生的session，然后用该对象给session域中传值。

![图 160](/images/20220301-90.png)

页面渲染session数据。

![图 161](/images/20220301-92.png)

点击访问。

![图 162](/images/20220301-93.png)

成功获取数据。

![图 163](/images/20220301-94.png)

#### 5.8.2 使用SpringMVC的注解往session域中共享数据

这个方法稍微麻烦一点，且没有原生ServletAPI的方法好用，还是建议用原生ServletAPI的HttpSession进行传值操作。

我们有如下请求链接。

![图 164](/images/20220301-95.png)

这是控制器方法，同样使用Map来往域对象中传值。

![图 165](/images/20220301-96.png)

但这样传过去的话只是request请求域中的值，而不是session中的，想把它转为session域中的值，需要在当前请求控制器类上添加一个注解@SessionAttributes(value = "你设置的key")

![图 166](/images/20220301-97.png)

这样一来，就成为了session域中的值了。

页面渲染session域中的值。

![图 167](/images/20220301-98.png)

点击访问。

![图 168](/images/20220301-99.png)

成功获取session域中的数据。

![图 169](/images/20220301-100.png)

#### 5.8.3 向application域共享数据

application其实就是ServletContext，只要在控制器方法中获得ServletContext对象，就能调用其方法往application域中传值。获得servletContext对象的方式有很多，比如用session就行。

有如下请求链接。

![图 170](/images/20220301-101.png)

控制器方法如下，形参中声明session，用session得到servletContext，即applicationContext，然后使用servletContext往application域中共享数据。

![图 171](/images/20220301-102.png)

页面渲染application域中数据。

![图 172](/images/20220301-103.png)

点击访问。

![图 173](/images/20220301-104.png)

成功获取域中数据。

![图 174](/images/20220301-105.png)

------

## 六、SpringMVC的视图

SpringMVC中的视图时view接口，视图的作用是渲染数据，将模型Model中的数据展示给用户

SpringMVC视图的种类很多，默认有转发视图(InternalResourceView)和重定向视图(RedirectView)

当工程引入jstl依赖，转发视图会自动转换为JstlVIew

若使用的视图技术为Thymeleaf，在SpringMVC的配置文件中配置了Thymeleaf的视图解析器，由此视图解析器解析之后所得到的是ThymeleafView。

### 6.1 ThymeleafView

在控制器方法中所设置的视图名称没有任何前缀时，此时的视图名称会被SpringMVC配置文件中所配置的视图解析器解析，视图名称拼接视图前缀和后缀所得到的最终路径，会通过转发的方式实现跳转。

我们有如下请求

![图 175](/images/20220302-01.png)

这是控制器方法，可以看到其最终return出去的字符串没有任何前缀和后缀，那么这种类型的字符串就会被我们在配置文件中配置的视图解析器所解析，而我们配置的正是thymeleaf视图解析器，所以没有任何前缀的视图名称，最后都会被thymeleaf解析。

![图 176](/images/20220302-02.png)

### 6.2 转发视图

SpringMVC中默认的转发视图是InternalResourceView

SpringMVC中创建转发视图的情况：

当控制器方法中所设置的视图名称以"forward:"为前缀时，创建InternalResourceView视图，此时的视图名称不会被SpringMVC配置文件中所配置的视图解析器解析，而是会将前缀"forward:"去掉，剩余部分作为最终路径通过转发的方式实现跳转

例如"forward:/"."forward:/user"

当我们想转发到一个请求时，可以使用这种方法。

如下，我们有个控制器方法，希望通过这个控制器方法，转发到我们上面的/testThymeleafView请求中，那我们肯定不能在return的地方写return "/testThymeleafView";因为没有加任何前缀的视图名称都会被thymeleaf所解析，然而thymeleaf解析之后会找不到相应的视图，因为这不是一个符合规则的视图名称。

我们得加上forward前缀，即: return "forward:/testThymeleafView"

![图 177](/images/20220302-03.png)

而此时这个转发所创建的视图实际上是InternalResourceView，因为视图名称前面加了forward前缀，所以会被创建成InternalResourceView。而当进入了/testThymeleafView中，会再创建一次视图，而这次的视图名称前面没有前缀，所以创建的是ThymeleafView视图。

虽然我们最终成功的到了success视图，但其实由于是转发，所以地址栏中的地址还是我们第一次发送的请求地址。

![图 178](/images/20220302-04.png)

### 6.3 重定向视图

SpringMVC中默认的重定向视图是RedirectView

当控制器方法中所设置的视图名称以"redirect:"为前缀时，创建RedirectView视图，此时的视图名称不会被SpringMVC配置文件中所配置的视图解析器解析，而是会将前缀"redirect:"去掉，剩余部分作为最终路径通过重定向的方式实现跳转。

例如"redirect:/", "redirect:/user"

转发和重定向的区别：

* 转发时浏览器只进行一次请求
* 重定向第一次访问我们的servlet，第二次访问我们重定向的地址
* 转发时第二次发送的是服务器内部的跳转，所以地址栏地址不变，还是第一次发送请求的地址
* 重定向发送了两次请求，所以地址栏中是我们重定向到的地址
* 转发可以拿到请求域中的数据，因为是一次请求
* 重定向不能拿到请求域中的请求，因为发送了两次请求，我们的数据共享在第一次的请求域中，第二次发送请求的时候就销毁了。

* 转发发生在服务器内部
* 重定向是浏览器发送两次请求

![图 179](/images/20220302-05.png)

我们访问/testRedirectView试试。可以看到，重定向到了/testThymeleafView，地址栏也发生了变化。

![图 180](/images/20220302-06.png)

我们说过，重定向后拿不到request域中数据，我们可以试试。使用Model向请求域中传值。

![图 181](/images/20220302-07.png)

在页面中解析request域中数据。

![图 182](/images/20220302-08.png)

再重新访问，可以看到，由于重定向是两次请求，所以拿不到请求域中的数据。

![图 183](/images/20220302-09.png)

### 6.4 视图控制器

在控制器方法中，仅用来实现页面跳转，即只需要设置视图名称时，可以将处理器方法使用view-controller标签进行标识。

像如下控制器方法，仅仅用来处理转发页面，而没有其他数据操作，即只进行了ModelAndView中的view，像这种，我们可以再配置文件中用view-controller标签进行标识。

![图 184](/images/20220302-10.png)

咋配置文件中使用mvc:view-controller标签。其中path的值对应我们@RequestMapping的value值，view-name就是设置视图名称，当然是对应我们的返回的视图名称。

![图 185](/images/20220302-11.png)

这个比较简单，知道格式就可以了。但要注意的是，这种方式只能在没有任何model的处理下才能使用。

然而，我们虽然能通过这种方式进入到想要进入的页面，如下。

![图 186](/images/20220302-12.png)

但我们点击任何一个请求，就会报404错误。

![图 187](/images/20220302-13.png)

为什么呢，当我们再配置文件中配置了一个控制器之后，我们所写的其他控制器方法将全部失效，我们需要配置一个其他东西。需要在配置文件中开启注解驱动，这样我们配置的其他控制器方法才会生效。

![图 188](/images/20220302-14.png)

重新访问任意请求，可以看到能够成功转发。

![图 189](/images/20220302-15.png)

### 6.5 InternalResourceViewResolver

当我们的视图使用的是JSP，我们就需要在配置文件中配置InternalResourceViewResolver用来解析jsp视图文件。而InternalResourceViewResolver的配置要简单很多，只需要配置前缀和后缀即可。

![图 190](/images/20220302-16.png)

控制器方法不变，这样配置即可进行访问，十分简便。

![图 191](/images/20220302-17.png)

------

## 七、RESTFul

### 7.1 RESTFul简介

RESTFul是一种风格，即格式。

REST：**Re**presentational **S**tate **T**ransfer，即 **表现层资源状态转移**

#### 7.1.1 资源

在我们学习java时，我们知道，万物皆对象。当我们学习了服务器后，将web放在服务器的过程，叫部署。当我们的工程部署在服务器中，我们工程中的内容在服务器上都叫做资源。比如一个页面，一个html页面，一个java对象，一个jsp页面，一个图片，一个文本等等都是一个资源。万物皆资源。

资源是一种看待服务器的方式，也就是，将服务器看作是很多离散的资源的组成。每个资源是服务器上的一个可命名的抽象概念。因为资源是一种抽象的概念，所以它不仅仅能代表服务器系统文件中的一个文件、数据库中的一张表等等具体的东西，可以将资源设计得要多抽象有多抽象，只要想象力允许且客户端应用开发者能够理解。与面向对象设计类似，资源是以名词为核心来组织得，首先关注的是名词。一个资源可以由一个或多个url来标识。url即是资源的名称，也是资源在web上的地址。对某个资源感兴趣的客户端应用，可以通过资源的url与其进行交互。

#### 7.1.2 资源的表述

资源的表述是一段对于资源在某个特定时刻的状态的描述。可以在客户端-服务器之间转移（交换）。资源的表述还可以有多种格式，例如html/xml/json/文本/图片/视频/音频等等。资源的表述格式可以通过协商机制来确定。请求-响应方向的表述通常使用不同的格式。

比如说，我当前访问的资源可以是html/图片等等，每一个资源不同，那么它当前的状态，表现就不同。

#### 7.1.3 状态转移

状态转移就是，在客户端和服务器端之间转移(transfer)代表资源状态的表述。通过转移和操作资源的表述来间接实现操作资源的目的。

就是我请求的是什么，服务器就要给我响应什么。即此时服务端的资源转移到了客户端。

资源就是工程中的任何东西，状态就是它的存在形式，比如html或者图片等等等等

我们向浏览器发送请求时，用的都是某个url，也就是统一资源定位符。该符号就是资源的表述，通过该符号，我们可以简介操作资源。

例子：我们有如下操作，通过id查找用户user，通过id删除用户user，通过id修改用户user。这几个操作的对象其实都是同一个，也就是user本身。

所以当我们用了RESTFul之后，既然操作的资源一样。那请求路径就一样。既然请求路径一样，那我们如何表示我们当前该如何操作这些资源呢？当然是通过转移浏览器发送请求路径去请求服务器中的资源，我请求的是什么，服务器就给我什么。

操作资源的表述=请求路径

### 7.2 RESTFul的实现

HTTP协议中，有4个表示操作方式的动词，他们分别对应四种基本操作，即增删改查(CRUD)

* GET：用来获取资源(READ)
* POST：用来新建资源(CREATE)
* PUT：用来更新资源(UPDATE)
* DELETE：用来删除资源(DELETE)

REST风格提倡URL地址使用统一的风格设计，从前到后每个单词使用斜杠分开，不适用句号键值对方式携带请求参数，而是将要发送给服务器的数据作为URL地址的一部分以保证整体风格的一致性。

| 操作 |        传统         |       REST        |
| :--: | :-----------------: | :---------------: |
| 查询 |  getUSerById?id=1   |  user/1→GET请求   |
| 增加 |       addUser       |   user→POST请求   |
| 删除 | deleteUserById?id=1 | user/1→DELETE请求 |
| 更新 |     updateUser      |   user→PUT请求    |

我们有如下三个请求链接。

* /user	GET请求	查询所有用户
* /user/1 GET请求   根据id1查询用户
* /user     POST请求 添加用户

注：a标签的链接发送的请求就是GET请求

![图 192](/images/20220302-18.png)

分别对应3个控制器方法。

![图 193](/images/20220302-19.png)

我们发送请求试试。

![图 194](/images/20220302-20.png)

查看输出

![图 195](/images/20220302-21.png)

### 7.3 HiddenHttpMethodFilter

由于浏览器只支持发送GET和POST方式的请求，那么该如何发送PUT和DELETE请求呢？

SpringMVC提供了**HiddenHttpMethodFilter**帮助我们将POST请求转换为DELETE或PUT请求

**HiddenHttpMethodFilter**处理PUT和DELETE请求的条件：

* 当前请求的请求方式必须为POST

* 当前请求必须传输请求参数_method

 我们需要用到**HiddenHttpMethodFilter**这个过滤器。所以我们得先再web.xml中注册。

![图 196](/images/20220302-22.png)

注意：这个过滤器应该当在字符过滤器后面，否则这个过滤器获得的请求参数无法被字符过滤器率先过滤。

#### 7.3.1 PUT

我们使用input的hidden标签，其name为_method，这是不变的，而value就是我们要发送的请求，这里是put。而我们form的method则必须是post，因为只有post请求才能转换为put和delete等。

![图 197](/images/20220302-23.png)

这时控制器方法，请求类型是PUT类型。

![图 198](/images/20220302-24.png)

我们提交数据。

![图 199](/images/20220302-25.png)

而后查看输出。

![图 200](/images/20220302-26.png)

#### 7.3.2 DELETE（未完成）

我们的删除经常会使用到超链接来实现，那么这样该怎么做呢？

这里通过ajax可以实现。

**由于这部分涉及到的知识还未完全掌握，所以先不写笔记。**    **2022-03-02 14:27**

------

## 八、HttpMessageConverter

HttpMessageConverter，报文信息转换器，将请求报文转换为java对象，或将java对象转换为响应报文

HttpMessageConverter提供了两个注解和两个类型：@RequestBody，@ResponseBody，RequestEntity,

ResponseEntity。

### 8.1 @RequestBody

@RequestBody可以获得请求体，需要在控制器方法设置一个形参，使用@RequestBody进行标识，当前请求的请求体就会为当前注解所标识的形参赋值。

请求报文由三个部分组成：请求头，请求空行，请求体。

请求体只有在我们发送post请求时才会有。

我们有如下一个表单，是post方式发送请求的。

![图 201](/images/20220302-27.png)

有如下控制器方法，其中有个String类型的形参，我们用@RequestBody修饰形参，那么请求体信息就会被赋值给该形参，请求体信息本身也是String类型的。

![图 202](/images/20220302-29.png)

我们再编导你填值，而后提交。

![图 203](/images/20220302-31.png)

查看输出信息，可以看到请求体信息被输出了。

![图 204](/images/20220302-33.png)

### 8.2 RequestEntity

RequestEntity是封装请求报文的一种类型，需要在控制器方法的形参中设置该类型的形参，当前请求的请求报文就会赋值给该形参，可以通过getHeaders()获取请求头信息，通过getBody()获取请求体信息。

我们有如下表单。

![图 205](/images/20220302-35.png)

有如下控制器方法，我们在形参中设置了RequestEntity类型的形参，然后在方法体中通过getHeaders()获取请求头信息，通过getBody()获取请求体信息。

![图 206](/images/20220302-37.png)

我们给表单填值后提交。

![图 207](/images/20220302-39.png)

查看输出，可以看到请求头和请求体都被输出了。

![图 208](/images/20220302-41.png)

```java
请求头信息为：[host:"localhost:8088", connection:"keep-alive", content-length:"28", cache-control:"max-age=0", sec-ch-ua:"" Not A;Brand";v="99", "Chromium";v="98", "Google Chrome";v="98"", sec-ch-ua-mobile:"?0", sec-ch-ua-platform:""Windows"", upgrade-insecure-requests:"1", origin:"http://localhost:8088", user-agent:"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/98.0.4758.102 Safari/537.36", accept:"text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.9", sec-fetch-site:"same-origin", sec-fetch-mode:"navigate", sec-fetch-user:"?1", sec-fetch-dest:"document", referer:"http://localhost:8088/SpringMVC/", accept-encoding:"gzip, deflate, br", accept-language:"zh-CN,zh;q=0.9", cookie:"Idea-4688924b=9d870196-e6ef-4d9b-8755-83021002d769", Content-Type:"application/x-www-form-urlencoded;charset=UTF-8"]
请求体信息为：username=admin&password=1234
```

referer:"http://localhost:8088/SpringMVC/" 这是来源页面

### 8.3 @ResponseBody

@ResponseBody用于标识一个控制器方法，可以将该方法的返回值直接作为响应报文的响应体响应到浏览器。就和原生servlet的response.getWriter().print一样。这句话的意思就是将我们print中的内容直接作为响应报文的响应体响应到浏览器，所以响应体是什么，我们在浏览器中看到的就是什么。转发和重定向之所以能到一个页面，就是在其中的响应体本身就是一个页面。

如下。

由于我们是将数据响应到浏览器，所以并不需要页面的转发，当然也就不需要返回视图名称了，于是就没有了返回值。既然是使用原生servlet的API，那么我们需要在形参上声明HttpServletResponse，而后用response对象往页面响应数据。

![图 209](/images/20220302-43.png)

我们点击请求链接。

![图 210](/images/20220302-45.png)

可以看到，数据被响应到了浏览器里。

![图 211](/images/20220302-47.png)

**SpringMVC的方式**

Spring给我们提供了一个注解：@ResponseBody，用于标识一个控制器方法，可以将该方法的返回值直接作为响应报文的响应体响应到浏览器。

![图 212](/images/20220302-49.png)

当我们没加@ResponseBody标识控制器方法时，我们return的东西，就是一个视图名称，会被视图解析器解析，而后转发到对应的页面。

而当我们在控制器方法上加了@ResponseBody注解的话，这里return的数据，就会作为响应报文，直接响应到浏览器中。

我们点击访问试试。

![图 213](/images/20220302-51.png)

可以看到，我们return的数据，直接作为响应体响应到了我们的浏览器中。

![图 214](/images/20220302-53.png)

### 8.4 SpringMVC处理json

既然@ResponseBody能响应文本，那是否能响应java对象呢？

我们有如下链接。用来测试@ResponseBody能否向浏览器响应一个java对象

![图 215](/images/20220302-55.png)

我们给控制器方法加上@ResponseBody注解，并返回一个User对象。

![图 216](/images/20220302-57.png)

我们点击链接，看看能否将User对象响应到浏览器中。很明显是不行的，因为HTML根本不认识JAVA对象。

![图 217](/images/20220302-59.png)

这时候，我们就得把java对象转换成json格式。要处理json，就得加入相对应的jar包。

我们在pom.xml中直接添加jackson的依赖坐标。

```xml
<dependency>
    <groupId>com.fasterxml.jackson.core</groupId>
    <artifactId>jackson-databind</artifactId>
    <version>2.13.1</version>
</dependency>
```

当我们添加好依赖，此时直接部署，再点击请求链接，就会发现，我们返回的User对象已经被解析成json格式的数据，并响应到浏览器中了。

![图 218](/images/20220302-61.png)

@ResponseBody处理json的步骤：

* 导入jackson的依赖

```xml
<dependency>
    <groupId>com.fasterxml.jackson.core</groupId>
    <artifactId>jackson-databind</artifactId>
    <version>2.13.1</version>
</dependency>
```

* 在springMVC的核心配置文件中开启mvc的注解驱动。此时在HandlerAdaptor中会自动装配一个消息转换器，MappingJackson2HttpMessageConverter，可以将响应到浏览器中的java对象转换为json格式的字符串。

```xml
<!--开启注解驱动-->
<mvc:annotation-driven/>
```

* 在处理器方法上使用@ResponseBody注解进行标识
* 将Java对象直接作为控制器方法的返回值返回，就会自动转换为json格式的字符串。

```java
@RequestMapping(value = "/testResponseUser")
@ResponseBody
public User testResponseUser()
{
    return new User(1,"admin","123456");
}
```

### 8.5 SpringMVC处理Ajax（未完成）

### 8.6 @RestController

@RestController注解是SpringMVC提供的一个复合注解，表示在控制器的类上，相当于为类添加了@Controller注解，并且为其中的每个方法添加了@ResponseBody注解。

### 8.6 ResponseEntity

ResponseEntity用于控制器方法的返回值类型，该控制器方法的返回值就是响应到浏览器的响应报文。它代表的就是当前所响应的实体，即我们自定义的响应报文。

------

## 九、SpringMVC下载和上传文件

### 9.1 下载文件

我们在webapp的statics的img文件夹下有3张图片。

![图 219](/images/20220302-63.png)

我们通过如下请求链接去下载其中的1.jpg文件。

![图 220](/images/20220302-68.png)

这是控制器方法。

![图 221](/images/20220302-65.png)

点击下载。

![图 222](/images/20220302-66.png)

可以看到，下载成功。

![图 223](/images/20220302-67.png)

### 9.2 文件上传

要想上传文件，需要添加依赖。

```xml
<!--文件上传依赖-->
<dependency>
    <groupId>commons-fileupload</groupId>
    <artifactId>commons-fileupload</artifactId>
    <version>1.4</version>
</dependency>
```

在springMVC的核心配置文件中配置如下内容，记住，这里的id必须要有，且id名必须为multipartResolver，这里SpringMVC是只根据id获取，只写个类是没有用的。

![图 224](/images/20220303-01.png)

这是我们的表单，其中enctype的参数必须改为multipart/form-data，才能完成文件上传操作。

![图 225](/images/20220303-02.png)

这是我们的控制器方法。

![图 226](/images/20220303-03.png)

点击选择文件。

![图 227](/images/20220303-04.png)

上传成功。

![图 228](/images/20220303-05.png)

查看被指定存放上传文件的文件夹，可以看到已经存在了。

![图 229](/images/20220303-06.png)

### 9.3 解决文件重名问题

如果我们上传了两个文件名一样的文件会怎么样呢？当然是后面的将前面的内容替换掉。为了解决这个问题的，我们就得在其文件名上做手脚。

众所周知，文件名是由文件名称+文件后缀组成。而当上传两个文件名一样的文件时，其后缀是不变的，所以我们只要截取它的后缀，并使用uuid随机生成文件名，将随机生成后的文件名加上截取出来的文件后缀，作为最终被上传的文件的文件名即可。

首先获取被上传文件的文件名。

![图 230](/images/20220303-07.png)

而后将文件的后缀名截取，当然是从最后一个 **.** 开始截取。

![图 231](/images/20220303-08.png)

而后获得一串String类型的uuid字符串。

![图 232](/images/20220303-09.png)

而后将uuid和截取得文件后缀组合成为最终文件名。

![图 233](/images/20220303-10.png)

而后和之前一样。

![图 234](/images/20220303-11.png)

我们试着上传一个1.jpg

![图 235](/images/20220303-12.png)

可以看到，上传之后，文件名就被换成了uuid。

![图 236](/images/20220303-13.png)

我们再上传一个1.jpg

![图 237](/images/20220303-12.png)

可以看到uuid不会重复。

![图 238](/images/20220303-14.png)

------

## 十、拦截器

### 10.1 拦截器的配置

SpringMVC中的拦截器用于拦截控制器方法的执行。

SpringMVC中的拦截器需要实现HandlerInterceptor或者继承HandlerInterceptorAdapter类。

SpringMVC的拦截器必须在SpringMVC的配置文件中进行配置。

**步骤**

首先，实现HandlerInterceptor接口并复写三个方法。这三个方法分别会在控制器方法执行前，执行时和执行后执行。

![图 239](/images/20220303-15.png)

### 10.1 配置方式一

在springmvc的核心配置文件中注册我们的实现类。

![图 240](/images/20220303-16.png)

当注册完毕，则表示对所有请求进行拦截。

我们开启服务，发现并没有进入首页。

![图 241](/images/20220303-17.png)

我们查看控制台输出，发现只有preHandle方法被执行了，后面两个方法没有执行。

![图 242](/images/20220303-18.png)

这是为什么呢？可以看到，我们的preHandle返回值是布尔类型的，当返回值为false，则表示在控制器方法开始执行之前，就开始拦截，且不会放行。

![图 243](/images/20220303-19.png)

我们将其改成true。

![图 244](/images/20220303-20.png)

再启动服务，发现被放行了，且三个方法都执行了。

![图 245](/images/20220303-21.png)

![图 246](/images/20220303-22.png)

### 10.2 配置方式二

我们给该拦截器类加上注解，让Spring容器可以管理它。

![图 247](/images/20220303-23.png)

然后使用ref标签去指向加了注解的该类。这种方式和方式一一样，都是对所有请求进行拦截的。

![图 248](/images/20220303-24.png)

### 10.3 配置方式三

这种方式是用到最多的，因为我们可以自己定义配置规则，十分方便。

使用mvc:interceptors标签可配置多个拦截器，在里面使用mvc:interceptor标签配置我们的拦截器。

mvc:mapping表示我们要对哪些请求进行拦截，我们填的是/**表示对/之后的任意多层目录进行拦截，也就是拦截所有。

<mvc:exculde-mapping表示我们要排除哪些请求，被排除的请求不会被拦截，自然也就不会执行拦截器中的方法，我们将首页进行排除，使其不会被拦截。

之后引用我们配置好的拦截器

![图 249](/images/20220303-25.png)

接着启动服务，可以看到我们顺利进入了首页，且没有被拦截，自然就没执行拦截器方法。

![图 250](/images/20220303-26.png)

控制台也没有输出任何内容。

![图 251](/images/20220303-27.png)

当我们点击链接，测试拦截器。会发现被拦截了下来，放行后执行了所有方法。

![图 252](/images/20220303-28.png)

![图 253](/images/20220303-29.png)

### 10.4 拦截器实例

那拦截器能做些什么呢？我们随便写个小实例了解一下。

如下，可以看到，我们复写的三个方法的形参中，都由请求和响应。

![图 254](/images/20220303-30.png)

我们对发送过来的请求的请求头信息进行判断，若符合一些规则，则不放行，若不符合，则放行。

![图 255](/images/20220303-31.png)

可以看到，请求头的Host信息与我们的判断条件一致，所以被拦截了下来。

![图 256](/images/20220303-32.png)

最终只有preHandle方法执行了，后面的方法由于没被放行，所以没有执行。

![图 257](/images/20220303-33.png)

### 10.5 拦截器的三个抽象方法

SpringMVC中的拦截器有三个抽象方法：

preHandle：控制器方法执行之前执行preHandle()，其boolean类型的返回值表示是否拦截或放行，返回true为放行，即调用控制器方法；返回false表示拦截，即不调用控制器方法。

postHandle：控制器方法执行之后执行postHandle()

afterCompletion：处理完视图和模型数据，渲染视图完毕之后执行afterCompletion()

------

## 十一、异常处理器

### 11.1 基于配置的异常处理

SpringMVC提供了一个处理控制器方法执行过程中所出现的异常的接口:HandlerExceptionResolver。

HandlerExceptionResolver接口的实现类有:DefaultHandlerExceptionResolver和SimpleMappingExceptionResolver

SpringMVC提供了自定义的异常处理器SimpleMappingExceptionResolver，使用方式:

![图 258](/images/20220303-34.png)

我们给exceptionAttribute设置了一个键ex，那么我们可以在它指定的error页面中解析这个key，就能得到他存在请求域中的错误详细信息。

![图 259](/images/20220303-35.png)

我们有如下请求链接。

![图 260](/images/20220303-36.png)

这是控制器方法，我们在里面故意写了一个错误的算式。

![图 261](/images/20220303-37.png)

我们发送请求，那么当他出现错误时，就会被我们配置好的异常处理器所解析。，前往指定的error页面，而后显示详细的错误信息。

![图 262](/images/20220303-38.png)

![图 263](/images/20220303-39.png)

### 11.2 基于注解的异常处理

我们重新创建一个类，给其标注@ControllerAdvice注解，其实这个注解本质上还是个@Controller，只不过在程序执行出现异常时，会由标注了这个注解的类的控制器方法进行接手处理。

再写一个控制器方法，该控制器方法必须标注@ExceptionHandler注解，其value对应的就是我们要处理的哪些异常的类，因为是数组，所以可以写多个。

而后在控制器形参上声明Exception，当我们的程序出现异常时，那么就会被这个控制器方法接手，而出现的异常会被封装在我们声明的Exception中。

还要声明一个Model，用来往请求域传值。

然后往请求域中传值，值就直接写声明的exception对象即可。

![图 264](/images/20220303-40.png)

发送请求，可以看到异常页面及异常信息。

![图 265](/images/20220303-41.png)

------

## 十二、注解配置SpringMVC

使用配置类和注解代替web.xml和SpringMVC配置文件的功能。

### 12.1 创建初始化类，代替web.xml

在Servlet3.0环境中，容器会在类路径中查找实现javax.servlet.ServletContainerlnitializer接口的类, 如果找到的话就用它来配置Servlet容器。

Spring提供了这个接口的实现，名为SpringServletContainerlnitializer, 这个类反过来又会查找实现WebApplicationInitializer的类并将配置的任务交给它们来完成。

Spring3.2引入了一 个便利的WebApplicationInitializer基础实现，名为AbstractAnnotationConfigDispatcherServletlnitializer, 当我们的类扩展了AbstractAnnotationConfigDispatcherServletnitializer并将其部署到Servlet3.0容器的时候，容器会自动发现它，并用它来配置Servlet上下文。

我们本来是用web.xml来配置一些初始化参数的，现在我们可以使用配置类来代替。

我们创建一个类，来继承AbstractAnnotationConfigDispatcherServletInitializer这个类，并重写它的三个方法。

![图 266](/images/20220303-42.png)

我们还需要配置过滤器，在web.xml中，我们配置了CharacterEncodingFilter字符集过滤器和HiddenHttpMethodFilter隐藏HTTP方法过滤器。

在配置类中，我们要再重写一个getServletFilters的方法，该方法可以用来配置所有的过滤器。

![图 267](/images/20220303-43.png)

### 12.2 其他配置

1. 扫描组件
2. 视图解析器
3. view-controller
4. default-servlet-handler
5. mvc注解驱动
6. 文件上传解析器
7. 异常处理
8. 拦截器

```java
package com.shuangchenyue.mvc.config;

import com.shuangchenyue.mvc.interceptor.TestInterceptor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.ComponentScan;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.context.ContextLoader;
import org.springframework.web.context.WebApplicationContext;
import org.springframework.web.multipart.MultipartResolver;
import org.springframework.web.multipart.commons.CommonsMultipartResolver;
import org.springframework.web.servlet.HandlerExceptionResolver;
import org.springframework.web.servlet.ViewResolver;
import org.springframework.web.servlet.config.annotation.*;
import org.springframework.web.servlet.handler.SimpleMappingExceptionResolver;
import org.thymeleaf.spring5.SpringTemplateEngine;
import org.thymeleaf.spring5.view.ThymeleafViewResolver;
import org.thymeleaf.templatemode.TemplateMode;
import org.thymeleaf.templateresolver.ITemplateResolver;
import org.thymeleaf.templateresolver.ServletContextTemplateResolver;

import java.util.List;
import java.util.Properties;

/**
 * @program: SpringMVC
 * @description:
 * @author: ShuangChenYue
 * @create: 2022-03-03 14:57
 **/
/*代替SpringMVC的配置文件
* 1.扫描组件
* 2.视图解析器
* 3.view-controller
* 4.default-servlet-handler
* 5.mvc注解驱动
* 6.文件上传解析器
* 7.异常处理
* 8.拦截器
*
* */
@Configuration
@ComponentScan(value = "com.shuangchenyue.mvc")//扫描包
@EnableWebMvc//开启MVC注解驱动
public class WebConfig implements WebMvcConfigurer
{
    //配置视图解析器

    //配置生成模板解析器
    @Bean
    public ITemplateResolver templateResolver()
    {
        WebApplicationContext webApplicationContext = ContextLoader.getCurrentWebApplicationContext();
        ServletContextTemplateResolver templateResolver = new ServletContextTemplateResolver(webApplicationContext.getServletContext());
        templateResolver.setPrefix("/WEB-INF/templates/");
        templateResolver.setSuffix(".html");
        templateResolver.setCharacterEncoding("UTF-8");
        templateResolver.setTemplateMode(TemplateMode.HTML);
        return templateResolver;
    }

    //生成模板引擎并为模板引擎注入模板解析器
    @Bean
    public SpringTemplateEngine templateEngine(ITemplateResolver templateResolver)
    {
        SpringTemplateEngine templateEngine = new SpringTemplateEngine();
        templateEngine.setTemplateResolver(templateResolver);
        return templateEngine;
    }

    //生成视图解析器并为解析器注入模板引擎
    @Bean
    public ViewResolver viewResolver(SpringTemplateEngine templateEngine)
    {
        ThymeleafViewResolver viewResolver = new ThymeleafViewResolver();
        viewResolver.setCharacterEncoding("UTF-8");
        viewResolver.setTemplateEngine(templateEngine);
        return viewResolver;
    }

    //相当于default-servlet-handler
    public void configureDefaultServletHandling(DefaultServletHandlerConfigurer configurer)
    {
        configurer.enable();
    }

    //配置拦截器
    public void addInterceptors(InterceptorRegistry registry)
    {
        TestInterceptor testInterceptor = new TestInterceptor();
        //自定义规则，添加被拦截的请求和排除
        registry.addInterceptor(testInterceptor).addPathPatterns("/**").excludePathPatterns("/");

    }

    //添加视图控制器
    public void addViewControllers(ViewControllerRegistry registry)
    {
        //设置请求路径和视图名称
        registry.addViewController("/hello").setViewName("hello");
    }

    //配置文件上传解析器
    @Bean
    public MultipartResolver multipartResolver()
    {
        CommonsMultipartResolver commonsMultipartResolver = new CommonsMultipartResolver();
        return commonsMultipartResolver;
    }

    //配置异常解析器

    public void configureHandlerExceptionResolvers(List<HandlerExceptionResolver> resolvers)
    {
        //需要new一个类
        SimpleMappingExceptionResolver exceptionResolver = new SimpleMappingExceptionResolver();
        //用properties的方式设置要处理的异常和视图名称
        Properties properties = new Properties();
        properties.setProperty("java.lang.ArithmeticException","error");
        //给异常解析器设置异常映射
        exceptionResolver.setExceptionMappings(properties);
        //SpringMVC会自动把异常信息共享在请求域中，这里就是设置请求域信息的键
        exceptionResolver.setExceptionAttribute("exception");
        //之后添加异常解析器
        resolvers.add(exceptionResolver);
    }
}
```

------

## 十三、SpringMVC执行流程

### 13.1 SpringMVC常用组件

* DispatcherServlet：**前端控制器**，不需要工程师开发，由框架提供

作用：统一处理请求和响应，整个流程控制的中心，由它调用其它组件处理用户的请求。

* HadlerMapping：处理器映射器，不需要工程师开发，由框架提供

作用：根据请求的url、method等信息查找Handler，即控制器方法。

* Handler：**处理器**，需要工程师开发

作用：在DispatcherServlet的控制下Handler对具体的用户请求进行处理。

* HandlerAdapter：**处理器适配器**，不需要工程师开发，由框架提供

作用：通过HandlerAdapter对处理器（控制器方法）进行执行。

* ViewResolver：**视图解析器**，不需要工程师开发，由框架提供

作用：进行视图解析，得到相应的视图，例如：ThymeleafView、InternalResourceView、RedirectView。

* View：**视图**，不需要工程师开发，由框架或视图技术提供

作用：将模型数据通过页面展示给用户。

### 13.2 DispatcherServlet初始化过程

不适合做笔记，建议看相关视频

### 13.3 DispatcherServlet服务过程

不适合做笔记，建议看相关视频

### 13.4 DispatcherServlet调用组件处理请求的过程

不适合做笔记，建议看相关视频

### 13.5 SpringMVC的执行过程

不适合做笔记，建议看相关视频

------

**2022-03-03 22:13**

**（完）**
