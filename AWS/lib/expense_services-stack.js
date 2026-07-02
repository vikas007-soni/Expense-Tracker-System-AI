"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExpenseTrackerServices = void 0;
const cdk = __importStar(require("aws-cdk-lib"));
const aws_ec2_1 = require("aws-cdk-lib/aws-ec2");
const aws_ecs_1 = require("aws-cdk-lib/aws-ecs");
const aws_elasticloadbalancingv2_1 = require("aws-cdk-lib/aws-elasticloadbalancingv2");
class ExpenseTrackerServices extends cdk.Stack {
    constructor(scope, id, props) {
        super(scope, id, props);
        const vpcId = cdk.aws_ssm.StringParameter.valueFromLookup(this, 'VpcId');
        const vpc = aws_ec2_1.Vpc.fromLookup(this, "VpcImported", {
            vpcId: vpcId
        });
        const privateSubnet1 = aws_ec2_1.Subnet.fromSubnetId(this, 'PrivateSubnet1', cdk.aws_ssm.StringParameter.valueFromLookup(this, 'PrivateSubnet-0'));
        const privateSubnet2 = aws_ec2_1.Subnet.fromSubnetId(this, 'PrivateSubnet2', cdk.aws_ssm.StringParameter.valueFromLookup(this, 'PrivateSubnet-1'));
        const dbSecurityGroup = new aws_ec2_1.SecurityGroup(this, 'DbSecurityGroup', {
            vpc,
            allowAllOutbound: true,
        });
        dbSecurityGroup.addIngressRule(aws_ec2_1.Peer.ipv4(vpc.vpcCidrBlock), aws_ec2_1.Port.tcp(3306), 'Allow MySQL traffic');
        dbSecurityGroup.addIngressRule(aws_ec2_1.Peer.ipv4(vpc.vpcCidrBlock), aws_ec2_1.Port.tcp(9092), 'Allow Kafka traffic');
        dbSecurityGroup.addIngressRule(aws_ec2_1.Peer.ipv4(vpc.vpcCidrBlock), aws_ec2_1.Port.tcp(2181), 'Allow Kafka to access Zookeeper');
        const cluster = new aws_ecs_1.Cluster(this, 'DatabaseKafkaCluster', {
            vpc,
            defaultCloudMapNamespace: {
                name: 'local',
            },
        });
        const nlb = new aws_elasticloadbalancingv2_1.NetworkLoadBalancer(this, 'DatabaseNLB', {
            vpc,
            internetFacing: false,
            vpcSubnets: { subnets: [privateSubnet1, privateSubnet2] },
        });
        const mysqlTaskDefination = new aws_ecs_1.FargateTaskDefinition(this, 'MySQLTaskDef');
        mysqlTaskDefination.addContainer('MySQLContainer', {
            image: aws_ecs_1.ContainerImage.fromRegistry('mysql:8.3.0'),
            environment: {
                MYSQL_ROOT_PASSWORD: 'password',
                MYSQL_USER: 'user',
                MYSQL_PASSWORD: 'password',
                MYSQL_ROOT_USER: 'root'
            },
            logging: aws_ecs_1.LogDrivers.awsLogs({
                streamPrefix: 'MySql',
                mode: aws_ecs_1.AwsLogDriverMode.NON_BLOCKING,
                maxBufferSize: cdk.Size.mebibytes(25)
            }),
            portMappings: [{ containerPort: 3306 }],
        });
        const zookeeperTaskDefination = new aws_ecs_1.FargateTaskDefinition(this, 'ZookeeperTaskDef', {
            memoryLimitMiB: 512,
            cpu: 256,
        });
        zookeeperTaskDefination.addContainer('ZookeeperContainer', {
            image: aws_ecs_1.ContainerImage.fromRegistry('confluentinc/cp-zookeeper:7.4.4'),
            environment: {
                ZOOKEEPER_CLIENT_PORT: '2181',
                ZOOKEEPER_TICK_TIME: '2000'
            },
            portMappings: [{ containerPort: 2181 }],
            logging: aws_ecs_1.LogDrivers.awsLogs({
                streamPrefix: 'Zookeeper',
                mode: aws_ecs_1.AwsLogDriverMode.NON_BLOCKING,
                maxBufferSize: cdk.Size.mebibytes(25)
            })
        });
        const kafkaTaskDefination = new aws_ecs_1.FargateTaskDefinition(this, 'KafkaTaskDef', {
            memoryLimitMiB: 1024,
            cpu: 512,
        });
        kafkaTaskDefination.addContainer('KafkaContainer', {
            image: aws_ecs_1.ContainerImage.fromRegistry('confluentinc/cp-kafka:7.4.4'),
            environment: {
                KAFKA_BROKER_ID: "1",
                KAFKA_ZOOKEEPER_CONNECT: 'zookeeper-service.local:2181',
                KAFKA_ADVERTISED_LISTENERS: `PLAINTEXT://${nlb.loadBalancerDnsName}:9092`,
                KAFKA_LISTENERS: 'PLAINTEXT://:9092',
                KAFKA_LISTENER_SECURITY_PROTOCOL_MAP: 'PLAINTEXT:PLAINTEXT',
                KAFKA_INTER_BROKER_LISTENER_NAME: 'PLAINTEXT',
                KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR: '3',
            },
            portMappings: [{ containerPort: 9092 }],
            logging: aws_ecs_1.LogDrivers.awsLogs({
                streamPrefix: 'Kafka',
                mode: aws_ecs_1.AwsLogDriverMode.NON_BLOCKING,
                maxBufferSize: cdk.Size.mebibytes(25)
            })
        });
        const mysqlService = new aws_ecs_1.FargateService(this, 'MySQLService', {
            cluster,
            taskDefinition: mysqlTaskDefination,
            desiredCount: 1,
            securityGroups: [dbSecurityGroup],
            vpcSubnets: { subnets: [privateSubnet1, privateSubnet2] },
        });
        const zookeeperService = new aws_ecs_1.FargateService(this, 'ZookeeperService', {
            cluster,
            taskDefinition: zookeeperTaskDefination,
            desiredCount: 3,
            securityGroups: [dbSecurityGroup],
            vpcSubnets: { subnets: [privateSubnet1, privateSubnet2] },
            cloudMapOptions: {
                name: 'zookeeper-service'
            },
        });
        const kafkaService = new aws_ecs_1.FargateService(this, 'KafkaService', {
            cluster,
            taskDefinition: kafkaTaskDefination,
            desiredCount: 3,
            securityGroups: [dbSecurityGroup],
            vpcSubnets: { subnets: [privateSubnet1, privateSubnet2] },
        });
        const mysqlTargetGroup = new aws_elasticloadbalancingv2_1.NetworkTargetGroup(this, 'MySQLTargetGroup', {
            vpc,
            port: 3306,
            protocol: aws_elasticloadbalancingv2_1.Protocol.TCP,
            targetType: aws_elasticloadbalancingv2_1.TargetType.IP
        });
        const kafkaTargetGroup = new aws_elasticloadbalancingv2_1.NetworkTargetGroup(this, 'KafkaTargetGroup', {
            vpc,
            port: 9092,
            protocol: aws_elasticloadbalancingv2_1.Protocol.TCP,
            targetType: aws_elasticloadbalancingv2_1.TargetType.IP,
        });
        mysqlTargetGroup.addTarget(mysqlService);
        kafkaTargetGroup.addTarget(kafkaService);
        nlb.addListener('MySQLListener', {
            port: 3306,
            protocol: aws_elasticloadbalancingv2_1.Protocol.TCP,
            defaultTargetGroups: [mysqlTargetGroup],
        });
        nlb.addListener('KafkaListener', {
            port: 9092,
            protocol: aws_elasticloadbalancingv2_1.Protocol.TCP,
            defaultTargetGroups: [kafkaTargetGroup],
        });
        new cdk.aws_ssm.StringParameter(this, `ExpenseTrackerServicesNLB`, {
            parameterName: `ExpenseTrackerServicesNLB`,
            stringValue: nlb.loadBalancerDnsName
        });
    }
}
exports.ExpenseTrackerServices = ExpenseTrackerServices;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiZXhwZW5zZV9zZXJ2aWNlcy1zdGFjay5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbImV4cGVuc2Vfc2VydmljZXMtc3RhY2sudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUEsaURBQW1DO0FBQ25DLGlEQUE2RTtBQUM3RSxpREFBbUk7QUFDbkksdUZBQXVIO0FBR3ZILE1BQWEsc0JBQXVCLFNBQVEsR0FBRyxDQUFDLEtBQUs7SUFDakQsWUFBWSxLQUFnQixFQUFFLEVBQVUsRUFBRSxLQUFzQjtRQUM1RCxLQUFLLENBQUMsS0FBSyxFQUFFLEVBQUUsRUFBRSxLQUFLLENBQUMsQ0FBQztRQUV4QixNQUFNLEtBQUssR0FBRyxHQUFHLENBQUMsT0FBTyxDQUFDLGVBQWUsQ0FBQyxlQUFlLENBQUMsSUFBSSxFQUFFLE9BQU8sQ0FBQyxDQUFDO1FBQ3pFLE1BQU0sR0FBRyxHQUFHLGFBQUcsQ0FBQyxVQUFVLENBQUMsSUFBSSxFQUFFLGFBQWEsRUFBRTtZQUM1QyxLQUFLLEVBQUUsS0FBSztTQUNmLENBQUMsQ0FBQztRQUVILE1BQU0sY0FBYyxHQUFHLGdCQUFNLENBQUMsWUFBWSxDQUFDLElBQUksRUFBRSxnQkFBZ0IsRUFBRSxHQUFHLENBQUMsT0FBTyxDQUFDLGVBQWUsQ0FBQyxlQUFlLENBQUMsSUFBSSxFQUFFLGlCQUFpQixDQUFDLENBQUMsQ0FBQztRQUN6SSxNQUFNLGNBQWMsR0FBRyxnQkFBTSxDQUFDLFlBQVksQ0FBQyxJQUFJLEVBQUUsZ0JBQWdCLEVBQUUsR0FBRyxDQUFDLE9BQU8sQ0FBQyxlQUFlLENBQUMsZUFBZSxDQUFDLElBQUksRUFBRSxpQkFBaUIsQ0FBQyxDQUFDLENBQUM7UUFFekksTUFBTSxlQUFlLEdBQUcsSUFBSSx1QkFBYSxDQUFDLElBQUksRUFBRSxpQkFBaUIsRUFBRTtZQUMvRCxHQUFHO1lBQ0gsZ0JBQWdCLEVBQUUsSUFBSTtTQUN6QixDQUFDLENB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QzdCLElBQUksRUFBRSxJQUFJO1lBQ1YsUUFBUSxFQUFFLHFDQUFRLENBQUMsR0FBRztZQUN0QixtQkFBbUIsRUFBRSxDQUFDLGdCQUFnQixDQUFDO1NBQzFDLENBQUMsQ0FBQztRQUdILElBQUksR0FBRyxDQUFDLE9BQU8sQ0FBQyxlQUFlLENBQUMsSUFBSSxFQUFFLDJCQUEyQixFQUFFO1lBQy9ELGFBQWEsRUFBRSwyQkFBMkI7WUFDMUMsV0FBVyxFQUFFLEdBQUcsQ0FBQyxtQkFBbUI7U0FDdkMsQ0FBQyxDQUFBO0lBRU4sQ0FBQztDQUNKO0FBOUpELHdEQThKQyIsInNvdXJjZXNDb250ZW50IjpbImltcG9ydCAqIGFzIGNkayBmcm9tICdhd3MtY2RrLWxpYic7XHJcbmltcG9ydCB7IFBlZXIsIFBvcnQsIFNlY3VyaXR5R3JvdXAsIFN1Ym5ldCwgVnBjIH0gZnJvbSAnYXdzLWNkay1saWIvYXdzLWVjMic7XHJcbmltcG9ydCB7IEF3c0xvZ0RyaXZlck1vZGUsIENsdXN0ZXIsIENvbnRhaW5lckltYWdlLCBGYXJnYXRlU2VydmljZSwgRmFyZ2F0ZVRhc2tEZWZpbml0aW9uLCBMb2dEcml2ZXJzIH0gZnJvbSAnYXdzLWNkay1saWIvYXdzLWVjcyc7XHJcbmltcG9ydCB7IE5ldHdvcmtMb2FkQmFsYW5jZXIsIE5ldHdvcmtUYXJnZXRHcm91cCwgUHJvdG9jb2wsIFRhcmdldFR5cGUgfSBmcm9tICdhd3MtY2RrLWxpYi9hd3MtZWxhc3RpY2xvYWRiYWxhbmNpbmd2Mic7XHJcbmltcG9ydCB7IENvbnN0cnVjdCB9IGZyb20gJ2NvbnN0cnVjdHMnO1xyXG5cclxuZXhwb3J0IGNsYXNzIEV4cGVuc2VUcmFja2VyU2VydmljZXMgZXh0ZW5kcyBjZGsuU3RhY2sge1xyXG4gICAgY29uc3RydWN0b3Ioc2NvcGU6IENvbnN0cnVjdCwgaWQ6IHN0cmluZywgcHJvcHM/OiBjZGsuU3RhY2tQcm9wcykge1xyXG4gICAgICAgIHN1cGVyKHNjb3BlLCBpZCwgcHJvcHMpO1xyXG5cclxuICAgICAgICBjb25zdCB2cGNJZCA9IGNkay5hd3Nfc3NtLlN0cmluZ1BhcmFtZXRlci52YWx1ZUZyb21Mb29rdXAodGhpcywgJ1ZwY0lkJyk7XHJcbiAgICAgICAgY29uc3QgdnBjID0gVnBjLmZyb21Mb29rdXAodGhpcywgXCJWcGNJbXBvcnRlZFwiLCB7XHJcbiAgICAgICAgICAgIHZwY0lkOiB2cGNJZFxyXG4gICAgICAgIH0pO1xyXG5cclxuICAgICAgICBjb25zdCBwcml2YXRlU3VibmV0MSA9IFN1Ym5ldC5mcm9tU3VibmV0SWQodGhpcywgJ1ByaXZhdGVTdWJuZXQxJywgY2RrLmF3c19zc20uU3RyaW5nUGFyYW1ldGVyLnZhbHVlRnJvbUxvb2t1cCh0aGlzLCAnUHJpdmF0ZVN1Ym5ldC0wJykpO1xyXG4gICAgICAgIGNvbnN0IHByaXZhdGVTdWJuZXQyID0gU3VibmV0LmZyb21TdWJuZXRJZCh0aGlzLCAnUHJpdmF0ZVN1Ym5ldDInLCBjZGsuYXdzX3NzbS5TdHJpbmdQYXJhbWV0ZXIudmFsdWVGcm9tTG9va3VwKHRoaXMsICdQcml2YXRlU3VibmV0LTEnKSk7XHJcblxyXG4gICAgICAgIGNvbnN0IGRiU2VjdXJpdHlHcm91cCA9IG5ldyBTZWN1cml0eUdyb3VwKHRoaXMsICdEYlNlY3VyaXR5R3JvdXAnLCB7XHJcbiAgICAgICAgICAgIHZwYyxcclxuICAgICAgICAgICAgYWxsb3dBbGxPdXRib3VuZDogdHJ1ZSxcclxuICAgICAgICB9KTtcclxuXHJcbiAgICAgICAgZGJTZWN1cml0eUdyb3VwLmFkZEluZ3Jlc3NSdWxlKFBlZXIuaXB2NCh2cGMudnBjQ2lkckJsb2NrKSwgUG9ydC50Y3AoMzMwNiksICdBbGxvdyBNeVNRTCB0cmFmZmljJyk7XHJcbiAgICAgICAgZGJTZWN1cml0eUdyb3VwLmFkZEluZ3Jlc3NSdWxlKFBlZXIuaXB2NCh2cGMudnBjQ2lkckJsb2NrKSwgUG9ydC50Y3AoOTA5MiksICdBbGxvdyBLYWZrYSB0cmFmZmljJyk7XHJcbiAgICAgICAgZGJTZWN1cml0eUdyb3VwLmFkZEluZ3Jlc3NSdWxlKFBlZXIuaXB2NCh2cGMudnBjQ2lkckJsb2NrKSwgUG9ydC50Y3AoMjE4MSksICdBbGxvdyBLYWZrYSB0byBhY2Nlc3MgWm9va2VlcGVyJyk7XHJcblxyXG4gICAgICAgIGNvbnN0IGNsdXN0ZXIgPSBuZXcgQ2x1c3Rlcih0aGlzLCAnRGF0YWJhc2VLYWZrYUNsdXN0ZXInLCB7XHJcbiAgICAgICAgICAgIHZwYyxcclxuICAgICAgICAgICAgZGVmYXVsdENsb3VkTWFwTmFtZXNwYWNlOiB7XHJcbiAgICAgICAgICAgICAgICBuYW1lOiAnbG9jYWwnLFxyXG4gICAgICAgICAgICB9LFxyXG4gICAgICAgIH0pO1xyXG5cclxuICAgICAgICBjb25zdCBubGIgPSBuZXcgTmV0d29ya0xvYWRCYWxhbmNlcih0aGlzLCAnRGF0YWJhc2VOTEInLCB7XHJcbiAgICAgICAgICAgIHZwYyxcclxuICAgICAgICAgICAgaW50ZXJuZXRGYWNpbmc6IGZhbHNlLFxyXG4gICAgICAgICAgICB2cGNTdWJuZXRzOiB7IHN1Ym5ldHM6IFtwcml2YXRlU3VibmV0MSwgcHJpdmF0ZVN1Ym5ldDJdIH0sXHJcbiAgICAgICAgfSk7XHJcblxyXG4gICAgICAgIGNvbnN0IG15c3FsVGFza0RlZmluYXRpb24gPSBuZXcgRmFyZ2F0ZVRhc2tEZWZpbml0aW9uKHRoaXMsICdNeVNRTFRhc2tEZWYnKTtcclxuICAgICAgICBteXNxbFRhc2tEZWZpbmF0aW9uLmFkZENvbnRhaW5lcignTXlTUUxDb250YWluZXInLCB7XHJcbiAgICAgICAgICAgIGltYWdlOiBDb250YWluZXJJbWFnZS5mcm9tUmVnaXN0cnkoJ215c3FsOjguMy4wJyksXHJcbiAgICAgICAgICAgIGVudmlyb25tZW50OiB7XHJcbiAgICAgICAgICAgICAgICBNWVNRTF9ST09UX1BBU1NXT1JEOiAncGFzc3dvcmQnLFxyXG4gICAgICAgICAgICAgICAgTVlTUUxfVVNFUjogJ3VzZXInLFxyXG4gICAgICAgICAgICAgICAgTVlTUUxfUEFTU1dPUkQ6ICdwYXNzd29yZCcsXHJcbiAgICAgICAgICAgICAgICBNWVNRTF9ST09UX1VTRVI6ICdyb290J1xyXG4gICAgICAgICAgICB9LFxyXG4gICAgICAgICAgICBsb2dnaW5nOiBMb2dEcml2ZXJzLmF3c0xvZ3Moe1xyXG4gICAgICAgICAgICAgICAgc3RyZWFtUHJlZml4OiAnTXlTcWwnLFxyXG4gICAgICAgICAgICAgICAgbW9kZTogQXdzTG9nRHJpdmVyTW9kZS5OT05fQkxPQ0tJTkcsXHJcbiAgICAgICAgICAgICAgICBtYXhCdWZmZXJTaXplOiBjZGsuU2l6ZS5tZWJpYnl0ZXMoMjUpXHJcbiAgICAgICAgICAgIH0pLFxyXG4gICAgICAgICAgICBwb3J0TWFwcGluZ3M6IFt7IGNvbnRhaW5lclBvcnQ6IDMzMDYgfV0sXHJcbiAgICAgICAgfSk7XHJcblxyXG4gICAgICAgIGNvbnN0IHpvb2tlZXBlclRhc2tEZWZpbmF0aW9uID0gbmV3IEZhcmdhdGVUYXNrRGVmaW5pdGlvbih0aGlzLCAnWm9va2VlcGVyVGFza0RlZicsIHtcclxuICAgICAgICAgICAgbWVtb3J5TGltaXRNaUI6IDUxMixcclxuICAgICAgICAgICAgY3B1OiAyNTYsXHJcbiAgICAgICAgfSk7XHJcblxyXG4gICAgICAgIHpvb2tlZXBlclRhc2tEZWZpbmF0aW9uLmFkZENvbnRhaW5lcignWm9va2VlcGVyQ29udGFpbmVyJywge1xyXG4gICAgICAgICAgICBpbWFnZTogQ29udGFpbmVySW1hZ2UuZnJvbVJlZ2lzdHJ5KCdjb25mbHVlbnRpbmMvY3Atem9va2VlcGVyOjcuNC40JyksXHJcbiAgICAgICAgICAgIGVudmlyb25tZW50OiB7XHJcbiAgICAgICAgICAgICAgICBaT09LRUVQRVJfQ0xJRU5UX1BPUlQ6ICcyMTgxJyxcclxuICAgICAgICAgICAgICAgIFpPT0tFRVBFUl9USUNLX1RJTUU6ICcyMDAwJ1xyXG4gICAgICAgICAgICB9LFxyXG4gICAgICAgICAgICBwb3J0TWFwcGluZ3M6IFt7IGNvbnRhaW5lclBvcnQ6IDIxODEgfV0sXHJcbiAgICAgICAgICAgIGxvZ2dpbmc6IExvZ0RyaXZlcnMuYXdzTG9ncyh7XHJcbiAgICAgICAgICAgICAgICBzdHJlYW1QcmVmaXg6ICdab29rZWVwZXInLFxyXG4gICAgICAgICAgICAgICAgbW9kZTogQXdzTG9nRHJpdmVyTW9kZS5OT05fQkxPQ0tJTkcsXHJcbiAgICAgICAgICAgICAgICBtYXhCdWZmZXJTaXplOiBjZGsuU2l6ZS5tZWJpYnl0ZXMoMjUpXHJcbiAgICAgICAgICAgIH0pXHJcbiAgICAgICAgfSk7XHJcblxyXG4gICAgICAgIGNvbnN0IGthZmthVGFza0RlZmluYXRpb24gPSBuZXcgRmFyZ2F0ZVRhc2tEZWZpbml0aW9uKHRoaXMsICdLYWZrYVRhc2tEZWYnLCB7XHJcbiAgICAgICAgICAgIG1lbW9yeUxpbWl0TWlCOiAxMDI0LFxyXG4gICAgICAgICAgICBjcHU6IDUxMixcclxuICAgICAgICB9KTtcclxuXHJcbiAgICAgICAga2Fma2FUYXNrRGVmaW5hdGlvbi5hZGRDb250YWluZXIoJ0thZmthQ29udGFpbmVyJywge1xyXG4gICAgICAgICAgICBpbWFnZTogQ29udGFpbmVySW1hZ2UuZnJvbVJlZ2lzdHJ5KCdjb25mbHVlbnRpbmMvY3Ata2Fma2E6Ny40LjQnKSxcclxuICAgICAgICAgICAgZW52aXJvbm1lbnQ6IHtcclxuICAgICAgICAgICAgICAgIEtBRktBX0JST0tFUl9JRDogXCIxXCIsXHJcbiAgICAgICAgICAgICAgICBLQUZLQV9aT09LRUVQRVJfQ09OTkVDVDogJ3pvb2tlZXBlci1zZXJ2aWNlLmxvY2FsOjIxODEnLFxyXG4gICAgICAgICAgICAgICAgS0FGS0FfQURWRVJUSVNFRF9MSVNURU5FUlM6IGBQTEFJTlRFWFQ6Ly8ke25sYi5sb2FkQmFsYW5jZXJEbnNOYW1lfTo5MDkyYCxcclxuICAgICAgICAgICAgICAgIEtBRktBX0xJU1RFTkVSUzogJ1BMQUlOVEVYVDovLzo5MDkyJyxcclxuICAgICAgICAgICAgICAgIEtBRktBX0xJU1RFTkVSX1NFQ1VSSVRZX1BST1RPQ09MX01BUDogJ1BMQUlOVEVYVDpQTEFJTlRFWFQnLFxyXG4gICAgICAgICAgICAgICAgS0FGS0FfSU5URVJfQlJPS0VSX0xJU1RFTkVSX05BTUU6ICdQTEFJTlRFWFQnLFxyXG4gICAgICAgICAgICAgICAgS0FGS0FfT0ZGU0VUU19UT1BJQ19SRVBMSUNBVElPTl9GQUNUT1I6ICczJyxcclxuICAgICAgICAgICAgfSxcclxuICAgICAgICAgICAgcG9ydE1hcHBpbmdzOiBbeyBjb250YWluZXJQb3J0OiA5MDkyIH1dLFxyXG4gICAgICAgICAgICBsb2dnaW5nOiBMb2dEcml2ZXJzLmF3c0xvZ3Moe1xyXG4gICAgICAgICAgICAgICAgc3RyZWFtUHJlZml4OiAnS2Fma2EnLFxyXG4gICAgICAgICAgICAgICAgbW9kZTogQXdzTG9nRHJpdmVyTW9kZS5OT05fQkxPQ0tJTkcsXHJcbiAgICAgICAgICAgICAgICBtYXhCdWZmZXJTaXplOiBjZGsuU2l6ZS5tZWJpYnl0ZXMoMjUpXHJcbiAgICAgICAgICAgIH0pXHJcbiAgICAgICAgfSk7XHJcblxyXG4gICAgICAgIGNvbnN0IG15c3FsU2VydmljZSA9IG5ldyBGYXJnYXRlU2VydmljZSh0aGlzLCAnTXlTUUxTZXJ2aWNlJywge1xyXG4gICAgICAgICAgICBjbHVzdGVyLFxyXG4gICAgICAgICAgICB0YXNrRGVmaW5pdGlvbjogbXlzcWxUYXNrRGVmaW5hdGlvbixcclxuICAgICAgICAgICAgZGVzaXJlZENvdW50OiAxLFxyXG4gICAgICAgICAgICBzZWN1cml0eUdyb3VwczogW2RiU2VjdXJpdHlHcm91cF0sXHJcbiAgICAgICAgICAgIHZwY1N1Ym5ldHM6IHsgc3VibmV0czogW3ByaXZhdGVTdWJuZXQxLCBwcml2YXRlU3VibmV0Ml0gfSxcclxuICAgICAgICB9KTtcclxuXHJcbiAgICAgICAgY29uc3Qgem9va2VlcGVyU2VydmljZSA9IG5ldyBGYXJnYXRlU2VydmljZSh0aGlzLCAnWm9va2VlcGVyU2VydmljZScsIHtcclxuICAgICAgICAgICAgY2x1c3RlcixcclxuICAgICAgICAgICAgdGFza0RlZmluaXRpb246IHpvb2tlZXBlclRhc2tEZWZpbmF0aW9uLFxyXG4gICAgICAgICAgICBkZXNpcmVkQ291bnQ6IDMsXHJcbiAgICAgICAgICAgIHNlY3VyaXR5R3JvdXBzOiBbZGJTZWN1cml0eUdyb3VwXSxcclxuICAgICAgICAgICAgdnBjU3VibmV0czogeyBzdWJuZXRzOiBbcHJpdmF0ZVN1Ym5ldDEsIHByaXZhdGVTdWJuZXQyXSB9LFxyXG4gICAgICAgICAgICBjbG91ZE1hcE9wdGlvbnM6IHtcclxuICAgICAgICAgICAgICAgIG5hbWU6ICd6b29rZWVwZXItc2VydmljZSdcclxuICAgICAgICAgICAgfSxcclxuICAgICAgICB9KTtcclxuXHJcbiAgICAgICAgY29uc3Qga2Fma2FTZXJ2aWNlID0gbmV3IEZhcmdhdGVTZXJ2aWNlKHRoaXMsICdLYWZrYVNlcnZpY2UnLCB7XHJcbiAgICAgICAgICAgIGNsdXN0ZXIsXHJcbiAgICAgICAgICAgIHRhc2tEZWZpbml0aW9uOiBrYWZrYVRhc2tEZWZpbmF0aW9uLFxyXG4gICAgICAgICAgICBkZXNpcmVkQ291bnQ6IDMsXHJcbiAgICAgICAgICAgIHNlY3VyaXR5R3JvdXBzOiBbZGJTZWN1cml0eUdyb3VwXSxcclxuICAgICAgICAgICAgdnBjU3VibmV0czogeyBzdWJuZXRzOiBbcHJpdmF0ZVN1Ym5ldDEsIHByaXZhdGVTdWJuZXQyXSB9LFxyXG4gICAgICAgIH0pO1xyXG5cclxuICAgICAgICBjb25zdCBteXNxbFRhcmdldEdyb3VwID0gbmV3IE5ldHdvcmtUYXJnZXRHcm91cCh0aGlzLCAnTXlTUUxUYXJnZXRHcm91cCcsIHtcclxuICAgICAgICAgICAgdnBjLFxyXG4gICAgICAgICAgICBwb3J0OiAzMzA2LFxyXG4gICAgICAgICAgICBwcm90b2NvbDogUHJvdG9jb2wuVENQLFxyXG4gICAgICAgICAgICB0YXJnZXRUeXBlOiBUYXJnZXRUeXBlLklQXHJcbiAgICAgICAgfSk7XHJcblxyXG4gICAgICAgIGNvbnN0IGthZmthVGFyZ2V0R3JvdXAgPSBuZXcgTmV0d29ya1RhcmdldEdyb3VwKHRoaXMsICdLYWZrYVRhcmdldEdyb3VwJywge1xyXG4gICAgICAgICAgICB2cGMsXHJcbiAgICAgICAgICAgIHBvcnQ6IDkwOTIsXHJcbiAgICAgICAgICAgIHByb3RvY29sOiBQcm90b2NvbC5UQ1AsXHJcbiAgICAgICAgICAgIHRhcmdldFR5cGU6IFRhcmdldFR5cGUuSVAsXHJcbiAgICAgICAgfSk7XHJcblxyXG5cclxuICAgICAgICBteXNxbFRhcmdldEdyb3VwLmFkZFRhcmdldChteXNxbFNlcnZpY2UpO1xyXG4gICAgICAgIGthZmthVGFyZ2V0R3JvdXAuYWRkVGFyZ2V0KGthZmthU2VydmljZSk7XHJcblxyXG4gICAgICAgIG5sYi5hZGRMaXN0ZW5lcignTXlTUUxMaXN0ZW5lcicsIHtcclxuICAgICAgICAgICAgcG9ydDogMzMwNixcclxuICAgICAgICAgICAgcHJvdG9jb2w6IFByb3RvY29sLlRDUCxcclxuICAgICAgICAgICAgZGVmYXVsdFRhcmdldEdyb3VwczogW215c3FsVGFyZ2V0R3JvdXBdLFxyXG4gICAgICAgIH0pO1xyXG5cclxuICAgICAgICBubGIuYWRkTGlzdGVuZXIoJ0thZmthTGlzdGVuZXInLCB7XHJcbiAgICAgICAgICAgIHBvcnQ6IDkwOTIsXHJcbiAgICAgICAgICAgIHByb3RvY29sOiBQcm90b2NvbC5UQ1AsXHJcbiAgICAgICAgICAgIGRlZmF1bHRUYXJnZXRHcm91cHM6IFtrYWZrYVRhcmdldEdyb3VwXSxcclxuICAgICAgICB9KTtcclxuXHJcbiAgICAgICAgXHJcbiAgICAgICAgbmV3IGNkay5hd3Nfc3NtLlN0cmluZ1BhcmFtZXRlcih0aGlzLCBgRXhwZW5zZVRyYWNrZXJTZXJ2aWNlc05MQmAsIHtcclxuICAgICAgICAgICAgcGFyYW1ldGVyTmFtZTogYEV4cGVuc2VUcmFja2VyU2VydmljZXNOTEJgLFxyXG4gICAgICAgICAgICBzdHJpbmdWYWx1ZTogbmxiLmxvYWRCYWxhbmNlckRuc05hbWVcclxuICAgICAgICB9KVxyXG4gICAgICAgIFxyXG4gICAgfVxyXG59Il19