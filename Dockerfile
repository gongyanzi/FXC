FROM 192.168.0.174:8081/component/nginx:1.22

ENV TZ=Asia/Shanghai
RUN ln -snf /usr/share/zoneinfo/$TZ /etc/localtime && echo $TZ > /etc/timezone

COPY magicsWeb/ /cloud/front/magicsWeb/
COPY nginx.conf /etc/nginx/nginx.conf
