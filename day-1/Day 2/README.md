# Docker Hub -- Build, Push, Tag & Pull

## الهدف

رفع تطبيق `my-simple-app` إلى Docker Hub باستخدام Repository عام، ثم حذف
الـ local tag وتجربة تنزيل الـ image مرة أخرى باستخدام `docker pull`.
![Docker Hub Push and Pull](PUSH-SIMPLE-APP.png)
## Repository

-   Docker Hub repository: `mohmedadil55/my-simple-app`
-   Tags تم رفعها: `v1` و `v2`

## الخطوات التي تم تنفيذها

### 1. رفع الإصدار الأول (v1)

تم رفع الـ image الموجودة محليًا إلى Docker Hub:

``` bash
docker push mohmedadil55/my-simple-app:v1
```

-   اكتمل رفع الـ layers بنجاح.
-   بعض الـ layers كانت موجودة مسبقًا في Official `postgres` image، لذلك
    تم عمل mount لها بدل رفعها مرة أخرى.
-   Digest:
    `sha256:0933510b64c959e7a90d11a2128389f4331d52510bf08684af4a7276907b631b`

### 2. بناء الإصدار الثاني (v2)

في البداية تمت محاولة البناء بدون تحديد Build Context:

``` bash
docker build -t my-simple-app:v2
```

وفشل الأمر لأن `docker build` يحتاج إلى تحديد مسار الـ build context.

بعدها تمت تجربة المسار الحالي:

``` bash
docker build -t my-simple-app:v2 .
```

لكن لم يتم العثور على `Dockerfile` في المسار الحالي.

ثم تمت تجربة مسار غير موجود:

``` bash
docker build -t my-simple-app:v2 ./simple-docker
```

وفشل لأن المسار غير موجود.

تم استخدام المسار الصحيح الذي يحتوي على Dockerfile وملف `index.html`:

``` bash
docker build -t my-simple-app:v2 /home/ma/Learning-Docker-path/day-1/simple-docker/
```

-   اكتمل البناء بنجاح.
-   الـ base image المستخدمة: `nginx:alpine`.
-   تم نسخ `index.html` إلى `/usr/share/nginx/html`.

### 3. إضافة Docker Hub tag للإصدار v2

تمت محاولة رفع `v2` قبل إنشاء tag باسم Docker Hub، فظهر الخطأ:

``` text
tag does not exist: mohmedadil55/my-simple-app:v2
```

تم إنشاء الـ tag المطلوب:

``` bash
docker tag my-simple-app:v2 mohmedadil55/my-simple-app:v2
```

ثم تم رفع الإصدار:

``` bash
docker push mohmedadil55/my-simple-app:v2
```

-   اكتمل الرفع بنجاح.
-   Digest:
    `sha256:7482fbf82f6478e68a5ae3a8bbbc00bbf39564add6c6d5ada2fcbd65f220831d`

### 4. التحقق من الـ images والـ tags

تم عرض الـ images المحلية باستخدام:

``` bash
docker image ls
```

وتمت تجربة الأمر التالي بالخطأ:

``` bash
docker tag ls
```

هذا ليس أمرًا لعرض الـ tags؛ لأن `docker tag` يحتاج إلى source image
وtarget image. الأمر المستخدم لعرض الـ images هو `docker image ls`.

### 5. حذف الـ local tag وتجربة Pull

تم حذف tag الخاص بـ Docker Hub:

``` bash
docker rmi mohmedadil55/my-simple-app:v2
```

وعند تكرار الأمر ظهر `No such image` لأن الـ tag كان قد أزيل بالفعل.

بعد ذلك تمت إزالة الـ tag المحلي الآخر:

``` bash
docker rmi my-simple-app:v2
```

ثم تمت تجربة `docker pull`، وحدث خطأ أولًا بسبب كتابة الأمر مرتين
متصلتين:

``` text
docker pulldocker pull ...
```

الأمر الصحيح الذي تم تنفيذه:

``` bash
docker pull mohmedadil55/my-simple-app:v2
```

-   اكتمل تنزيل الإصدار `v2` بنجاح من Docker Hub.
-   ظهرت النتيجة: `Downloaded newer image`.
-   تم التأكد من وجود الـ image محليًا مرة أخرى باستخدام:

``` bash
docker image ls
```

## الأخطاء التي واجهتنا وكيف تم حلها

  ----------------------------------------------------------------------------
  المشكلة                      السبب                   الحل
  ---------------------------- ----------------------- -----------------------
  `docker build` بدون path     لم يتم تحديد Build      إضافة مسار البناء في
                               Context                 نهاية الأمر

  `Dockerfile: no such file`   المسار الحالي لا يحتوي  استخدام المسار الصحيح
                               على Dockerfile          للمشروع

  `path not found`             مسار `./simple-docker`  استخدام المسار الكامل
                               غير موجود من مكان       الصحيح
                               التنفيذ                 

  `tag does not exist` أثناء   لم يتم إنشاء tag باسم   تنفيذ `docker tag` ثم
  Push                         Docker Hub              `docker push`

  `docker tag ls`              استخدام أمر tag كأنه    استخدام
                               أمر عرض                 `docker image ls`

  `No such image` بعد          الـ tag تمت إزالته      عدم تكرار الحذف بعد
  `docker rmi`                 بالفعل                  نجاحه

  `docker pulldocker pull`     دمج أمرين في أمر واحد   تنفيذ `docker pull` مرة
                               بالخطأ                  واحدة
  ----------------------------------------------------------------------------

## الأوامر الأساسية المستخدمة

``` bash
# Build
docker build -t my-simple-app:v2 /home/ma/Learning-Docker-path/day-1/simple-docker/

# Tag
docker tag my-simple-app:v2 mohmedadil55/my-simple-app:v2

# Push
docker push mohmedadil55/my-simple-app:v2

# Remove local tags/image
docker rmi mohmedadil55/my-simple-app:v2
docker rmi my-simple-app:v2

# Pull
docker pull mohmedadil55/my-simple-app:v2

# List local images
docker image ls
```

## النتيجة

تم رفع نسختين (`v1` و`v2`) من `my-simple-app` إلى Docker Hub بنجاح. وتم
اختبار تنزيل `v2` مرة أخرى باستخدام `docker pull` والتأكد من عودتها إلى
قائمة الـ local images.

**ملاحظة:** السجل يثبت نجاح `push` و`pull`، لكنه لا يتضمن اختبار تشغيل
التطبيق بعد التنزيل باستخدام `docker run`.
