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
exports.ExpenseBackendServices = void 0;
const cdk = __importStar(require("aws-cdk-lib"));
const aws_ec2_1 = require("aws-cdk-lib/aws-ec2");
const assets = __importStar(require("aws-cdk-lib/aws-ecr-assets"));
const path = __importStar(require("path"));
const ecs = __importStar(require("aws-cdk-lib/aws-ecs"));
const elbv2 = __importStar(require("aws-cdk-lib/aws-elasticloadbalancingv2"));
const aws_logs_1 = require("aws-cdk-lib/aws-logs");
class ExpenseBackendServices extends cdk.Stack {
    constructor(scope, id, props) {
        super(scope, id, props);
        const vpc = aws_ec2_1.Vpc.fromLookup(this, 'VpcImported', {
            vpcId: cdk.aws_ssm.StringParameter.valueFromLookup(this, 'VpcId')
        });
        const privateSubnet1 = aws_ec2_1.Subnet.fromSubnetId(this, 'PrivateSubnet1', cdk.aws_ssm.StringParameter.valueFromLookup(this, 'PrivateSubnet-0'));
        const privateSubnet2 = aws_ec2_1.Subnet.fromSubnetId(this, 'PrivateSubnet2', cdk.aws_ssm.StringParameter.valueFromLookup(this, 'PrivateSubnet-1'));
        const nlbDnsName = cdk.aws_ssm.StringParameter.valueFromLookup(this, "ExpenseTrackerServicesNLB");
        const servicesSecurityGroup = new aws_ec2_1.SecurityGroup(this, 'BackendServicesSecurityGroup', {
            vpc,
            allowAllOutbound: true
        });
        const authServiceImage = new assets.DockerImageAsset(this, 'AuthServiceImage', {
            directory: path.join('..', '..', 'Apps', 'Services', 'authservice'),
        });
        const cluster = new ecs.Cluster(this, 'ExpenseBackendCluster', {
            vpc: vpc
        });
        const authServiceTaskDef = new ecs.FargateTaskDefinition(this, 'AuthServiceTaskDef', {
            memoryLimitMiB: 1024,
            cpu: 512,
        });
        authServiceTaskDef.addContainer('AuthServiceContainer', {
            image: ecs.ContainerImage.fromDockerImageAsset(authServiceImage),
            logging: ecs.LogDrivers.awsLogs({
                streamPrefix: "AuthService",
                logRetention: aws_logs_1.RetentionDays.ONE_WEEK
            }),
            portMappings: [{ containerPort: 9898 }],
            environment: {
                MYSQL_HOST: nlbDnsName,
                MYSQL_PORT: '3306',
                MYSQL_DB: 'authservice',
                MYSQL_USER: 'user',
                MYSQL_PASSWORD: 'password',
                KAFKA_HOST: nlbDnsName,
                KAFKA_PORT: '9092'
            }
        });
        const authFargateService = new ecs.FargateService(this, 'AuthService', {
            cluster: cluster,
            taskDefinition: authServiceTaskDef,
            desiredCount: 1,
            securityGroups: [servicesSecurityGroup],
            vpcSubnets: { subnets: [privateSubnet1, privateSubnet2] },
            assignPublicIp: false
        });
        const authServiceAlb = new elbv2.ApplicationLoadBalancer(this, 'AuthServiceALB', {
            vpc,
            internetFacing: false,
            vpcSubnets: { subnets: [privateSubnet1, privateSubnet2] }
        });
        const authServiceTargetGroup = new elbv2.ApplicationTargetGroup(this, 'AuthServiceTargetGroup', {
            vpc,
            port: 9898,
            protocol: elbv2.ApplicationProtocol.HTTP,
            targetType: elbv2.TargetType.IP,
            healthCheck: {
                path: '/health',
                interval: cdk.Duration.seconds(60)
            }
        });
        authServiceTargetGroup.addTarget(authFargateService);
        const listener = authServiceAlb.addListener('AuthServiceListener', {
            port: 80,
            defaultTargetGroups: [authServiceTargetGroup]
        });
        new cdk.CfnOutput(this, 'AuthServiceALBDNS', {
            value: authServiceAlb.loadBalancerDnsName,
            description: 'Auth Service ALB DNS Name',
        });
    }
}
exports.ExpenseBackendServices = ExpenseBackendServices;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiZXhwZW5zZV9iYWNrZW5kX3NlcnZpY2VzLXN0YWNrLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiZXhwZW5zZV9iYWNrZW5kX3NlcnZpY2VzLXN0YWNrLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBLGlEQUFtQztBQUNuQyxpREFBaUU7QUFFakUsbUVBQXFEO0FBQ3JELDJDQUE2QjtBQUM3Qix5REFBMkM7QUFDM0MsOEVBQWdFO0FBQ2hFLG1EQUFxRDtBQUVyRCxNQUFhLHNCQUF1QixTQUFRLEdBQUcsQ0FBQyxLQUFLO0lBRWpELFlBQVksS0FBZ0IsRUFBRSxFQUFVLEVBQUUsS0FBc0I7UUFDNUQsS0FBSyxDQUFDLEtBQUssRUFBRSxFQUFFLEVBQUUsS0FBSyxDQUFDLENBQUM7UUFFeEIsTUFBTSxHQUFHLEdBQUcsYUFBRyxDQUFDLFVBQVUsQ0FBQyxJQUFJLEVBQUUsYUFBYSxFQUFFO1lBQzVDLEtBQUssRUFBRSxHQUFHLENBQUMsT0FBTyxDQUFDLGVBQWUsQ0FBQyxlQUFlLENBQUMsSUFBSSxFQUFFLE9BQU8sQ0FBQztTQUNwRSxDQUFDLENBQUM7UUFFSCxNQUFNLGNBQWMsR0FBRyxnQkFBTSxDQUFDLFlBQVksQ0FBQyxJQUFJLEVBQUUsZ0JBQWdCLEVBQUUsR0FBRyxDQUFDLE9BQU8sQ0FBQyxlQUFlLENBQUMsZUFBZSxDQUFDLElBQUksRUFBRSxpQkFBaUIsQ0FBQyxDQUFDLENBQUM7UUFDekksTUFBTSxjQUFjLEdBQUcsZ0JBQU0sQ0FBQyxZQUFZLENBQUMsSUFBSSxFQUFFLGdCQUFnQixFQUFFLEdBQUcsQ0FBQyxPQUFPLENBQUMsZUFBZSxDQUFDLGVBQWUsQ0FBQyxJQUFJLEVBQUUsaUJBQWlCLENBQUMsQ0FBQyxDQUFDO1FBRXpJLE1BQU0sVUFBVSxHQUFHLEdBQUcsQ0FBQyxPQUFPLENBQUMsZUFBZSxDQUFDLGVBQWUsQ0FBQyxJQUFJLEVBQUUsMkJBQTJCLENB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cUIsRUFBRTtZQUMvRCxJQUFJLEVBQUUsRUFBRTtZQUNSLG1CQUFtQixFQUFFLENBQUMsc0JBQXNCLENBQUM7U0FDaEQsQ0FBQyxDQUFBO1FBRUYsSUFBSSxHQUFHLENBQUMsU0FBUyxDQUFDLElBQUksRUFBRSxtQkFBbUIsRUFBRTtZQUN6QyxLQUFLLEVBQUUsY0FBYyxDQUFDLG1CQUFtQjtZQUN6QyxXQUFXLEVBQUUsMkJBQTJCO1NBQzNDLENBQUMsQ0FBQztJQUVQLENBQUM7Q0FHSjtBQTNGRCx3REEyRkMiLCJzb3VyY2VzQ29udGVudCI6WyJpbXBvcnQgKiBhcyBjZGsgZnJvbSAnYXdzLWNkay1saWInO1xyXG5pbXBvcnQgeyBTZWN1cml0eUdyb3VwLCBTdWJuZXQsIFZwYyB9IGZyb20gJ2F3cy1jZGstbGliL2F3cy1lYzInO1xyXG5pbXBvcnQgeyBDb25zdHJ1Y3QgfSBmcm9tICdjb25zdHJ1Y3RzJztcclxuaW1wb3J0ICogYXMgYXNzZXRzIGZyb20gJ2F3cy1jZGstbGliL2F3cy1lY3ItYXNzZXRzJztcclxuaW1wb3J0ICogYXMgcGF0aCBmcm9tIFwicGF0aFwiO1xyXG5pbXBvcnQgKiBhcyBlY3MgZnJvbSAnYXdzLWNkay1saWIvYXdzLWVjcyc7XHJcbmltcG9ydCAqIGFzIGVsYnYyIGZyb20gJ2F3cy1jZGstbGliL2F3cy1lbGFzdGljbG9hZGJhbGFuY2luZ3YyJztcclxuaW1wb3J0IHsgUmV0ZW50aW9uRGF5cyB9IGZyb20gJ2F3cy1jZGstbGliL2F3cy1sb2dzJztcclxuXHJcbmV4cG9ydCBjbGFzcyBFeHBlbnNlQmFja2VuZFNlcnZpY2VzIGV4dGVuZHMgY2RrLlN0YWNrIHtcclxuICAgXHJcbiAgICBjb25zdHJ1Y3RvcihzY29wZTogQ29uc3RydWN0LCBpZDogc3RyaW5nLCBwcm9wcz86IGNkay5TdGFja1Byb3BzKXtcclxuICAgICAgICBzdXBlcihzY29wZSwgaWQsIHByb3BzKTtcclxuICAgICAgICBcclxuICAgICAgICBjb25zdCB2cGMgPSBWcGMuZnJvbUxvb2t1cCh0aGlzLCAnVnBjSW1wb3J0ZWQnLCB7XHJcbiAgICAgICAgICAgIHZwY0lkOiBjZGsuYXdzX3NzbS5TdHJpbmdQYXJhbWV0ZXIudmFsdWVGcm9tTG9va3VwKHRoaXMsICdWcGNJZCcpXHJcbiAgICAgICAgfSk7XHJcblxyXG4gICAgICAgIGNvbnN0IHByaXZhdGVTdWJuZXQxID0gU3VibmV0LmZyb21TdWJuZXRJZCh0aGlzLCAnUHJpdmF0ZVN1Ym5ldDEnLCBjZGsuYXdzX3NzbS5TdHJpbmdQYXJhbWV0ZXIudmFsdWVGcm9tTG9va3VwKHRoaXMsICdQcml2YXRlU3VibmV0LTAnKSk7XHJcbiAgICAgICAgY29uc3QgcHJpdmF0ZVN1Ym5ldDIgPSBTdWJuZXQuZnJvbVN1Ym5ldElkKHRoaXMsICdQcml2YXRlU3VibmV0MicsIGNkay5hd3Nfc3NtLlN0cmluZ1BhcmFtZXRlci52YWx1ZUZyb21Mb29rdXAodGhpcywgJ1ByaXZhdGVTdWJuZXQtMScpKTtcclxuXHJcbiAgICAgICAgY29uc3QgbmxiRG5zTmFtZSA9IGNkay5hd3Nfc3NtLlN0cmluZ1BhcmFtZXRlci52YWx1ZUZyb21Mb29rdXAodGhpcywgXCJFeHBlbnNlVHJhY2tlclNlcnZpY2VzTkxCXCIpO1xyXG5cclxuICAgICAgICBjb25zdCBzZXJ2aWNlc1NlY3VyaXR5R3JvdXAgPSBuZXcgU2VjdXJpdHlHcm91cCh0aGlzLCAnQmFja2VuZFNlcnZpY2VzU2VjdXJpdHlHcm91cCcsIHtcclxuICAgICAgICAgICAgdnBjLFxyXG4gICAgICAgICAgICBhbGxvd0FsbE91dGJvdW5kOiB0cnVlXHJcbiAgICAgICAgfSk7XHJcblxyXG4gICAgICAgIGNvbnN0IGF1dGhTZXJ2aWNlSW1hZ2UgPSBuZXcgYXNzZXRzLkRvY2tlckltYWdlQXNzZXQodGhpcywgJ0F1dGhTZXJ2aWNlSW1hZ2UnLCB7XHJcbiAgICAgICAgICAgIGRpcmVjdG9yeTogcGF0aC5qb2luKCcuLicsICcuLicsJ0FwcHMnLCAnU2VydmljZXMnLCAnYXV0aHNlcnZpY2UnKSxcclxuICAgICAgICB9KTtcclxuXHJcbiAgICAgICAgY29uc3QgY2x1c3RlciA9IG5ldyBlY3MuQ2x1c3Rlcih0aGlzLCAnRXhwZW5zZUJhY2tlbmRDbHVzdGVyJywge1xyXG4gICAgICAgICAgICB2cGM6IHZwY1xyXG4gICAgICAgIH0pXHJcblxyXG4gICAgICAgIGNvbnN0IGF1dGhTZXJ2aWNlVGFza0RlZiA9IG5ldyBlY3MuRmFyZ2F0ZVRhc2tEZWZpbml0aW9uKHRoaXMsICdBdXRoU2VydmljZVRhc2tEZWYnLCB7XHJcbiAgICAgICAgICAgIG1lbW9yeUxpbWl0TWlCOiAxMDI0LFxyXG4gICAgICAgICAgICBjcHU6IDUxMixcclxuICAgICAgICB9KTtcclxuXHJcbiAgICAgICAgYXV0aFNlcnZpY2VUYXNrRGVmLmFkZENvbnRhaW5lcignQXV0aFNlcnZpY2VDb250YWluZXInLCB7XHJcbiAgICAgICAgICAgIGltYWdlOiBlY3MuQ29udGFpbmVySW1hZ2UuZnJvbURvY2tlckltYWdlQXNzZXQoYXV0aFNlcnZpY2VJbWFnZSksXHJcbiAgICAgICAgICAgIGxvZ2dpbmc6IGVjcy5Mb2dEcml2ZXJzLmF3c0xvZ3Moe1xyXG4gICAgICAgICAgICAgICAgc3RyZWFtUHJlZml4OiBcIkF1dGhTZXJ2aWNlXCIsXHJcbiAgICAgICAgICAgICAgICBsb2dSZXRlbnRpb246IFJldGVudGlvbkRheXMuT05FX1dFRUsgXHJcbiAgICAgICAgICAgIH0pLFxyXG4gICAgICAgICAgICBwb3J0TWFwcGluZ3M6IFt7Y29udGFpbmVyUG9ydDogOTg5OH1dLFxyXG4gICAgICAgICAgICBlbnZpcm9ubWVudDoge1xyXG4gICAgICAgICAgICAgICAgTVlTUUxfSE9TVDogbmxiRG5zTmFtZSxcclxuICAgICAgICAgICAgICAgIE1ZU1FMX1BPUlQ6ICczMzA2JyxcclxuICAgICAgICAgICAgICAgIE1ZU1FMX0RCOiAnYXV0aHNlcnZpY2UnLFxyXG4gICAgICAgICAgICAgICAgTVlTUUxfVVNFUjogJ3VzZXInLFxyXG4gICAgICAgICAgICAgICAgTVlTUUxfUEFTU1dPUkQ6ICdwYXNzd29yZCcsXHJcbiAgICAgICAgICAgICAgICBLQUZLQV9IT1NUOiBubGJEbnNOYW1lLFxyXG4gICAgICAgICAgICAgICAgS0FGS0FfUE9SVDogJzkwOTInXHJcbiAgICAgICAgICAgIH1cclxuICAgICAgICB9KTtcclxuXHJcbiAgICAgICAgY29uc3QgYXV0aEZhcmdhdGVTZXJ2aWNlID0gbmV3IGVjcy5GYXJnYXRlU2VydmljZSh0aGlzLCAnQXV0aFNlcnZpY2UnLCB7XHJcbiAgICAgICAgICAgIGNsdXN0ZXI6IGNsdXN0ZXIsXHJcbiAgICAgICAgICAgIHRhc2tEZWZpbml0aW9uOiBhdXRoU2VydmljZVRhc2tEZWYsXHJcbiAgICAgICAgICAgIGRlc2lyZWRDb3VudDogMSxcclxuICAgICAgICAgICAgc2VjdXJpdHlHcm91cHM6IFtzZXJ2aWNlc1NlY3VyaXR5R3JvdXBdLFxyXG4gICAgICAgICAgICB2cGNTdWJuZXRzOiB7c3VibmV0czogW3ByaXZhdGVTdWJuZXQxLCBwcml2YXRlU3VibmV0Ml19LFxyXG4gICAgICAgICAgICBhc3NpZ25QdWJsaWNJcDogZmFsc2VcclxuICAgICAgICB9KTtcclxuXHJcbiAgICAgICAgY29uc3QgYXV0aFNlcnZpY2VBbGIgPSBuZXcgZWxidjIuQXBwbGljYXRpb25Mb2FkQmFsYW5jZXIodGhpcywgJ0F1dGhTZXJ2aWNlQUxCJywge1xyXG4gICAgICAgICAgICB2cGMsXHJcbiAgICAgICAgICAgIGludGVybmV0RmFjaW5nOiBmYWxzZSxcclxuICAgICAgICAgICAgdnBjU3VibmV0czoge3N1Ym5ldHM6IFtwcml2YXRlU3VibmV0MSwgcHJpdmF0ZVN1Ym5ldDJdfVxyXG4gICAgICAgIH0pO1xyXG5cclxuICAgICAgICBjb25zdCBhdXRoU2VydmljZVRhcmdldEdyb3VwID0gbmV3IGVsYnYyLkFwcGxpY2F0aW9uVGFyZ2V0R3JvdXAodGhpcywgJ0F1dGhTZXJ2aWNlVGFyZ2V0R3JvdXAnLCB7XHJcbiAgICAgICAgICAgIHZwYyxcclxuICAgICAgICAgICAgcG9ydDogOTg5OCxcclxuICAgICAgICAgICAgcHJvdG9jb2w6IGVsYnYyLkFwcGxpY2F0aW9uUHJvdG9jb2wuSFRUUCxcclxuICAgICAgICAgICAgdGFyZ2V0VHlwZTogZWxidjIuVGFyZ2V0VHlwZS5JUCxcclxuICAgICAgICAgICAgaGVhbHRoQ2hlY2s6IHtcclxuICAgICAgICAgICAgICAgIHBhdGg6ICcvaGVhbHRoJyxcclxuICAgICAgICAgICAgICAgIGludGVydmFsOiBjZGsuRHVyYXRpb24uc2Vjb25kcyg2MClcclxuICAgICAgICAgICAgfVxyXG4gICAgICAgIH0pXHJcblxyXG4gICAgICAgIGF1dGhTZXJ2aWNlVGFyZ2V0R3JvdXAuYWRkVGFyZ2V0KGF1dGhGYXJnYXRlU2VydmljZSk7XHJcblxyXG4gICAgICAgIGNvbnN0IGxpc3RlbmVyID0gYXV0aFNlcnZpY2VBbGIuYWRkTGlzdGVuZXIoJ0F1dGhTZXJ2aWNlTGlzdGVuZXInLCB7XHJcbiAgICAgICAgICAgIHBvcnQ6IDgwLFxyXG4gICAgICAgICAgICBkZWZhdWx0VGFyZ2V0R3JvdXBzOiBbYXV0aFNlcnZpY2VUYXJnZXRHcm91cF1cclxuICAgICAgICB9KVxyXG5cclxuICAgICAgICBuZXcgY2RrLkNmbk91dHB1dCh0aGlzLCAnQXV0aFNlcnZpY2VBTEJETlMnLCB7XHJcbiAgICAgICAgICAgIHZhbHVlOiBhdXRoU2VydmljZUFsYi5sb2FkQmFsYW5jZXJEbnNOYW1lLFxyXG4gICAgICAgICAgICBkZXNjcmlwdGlvbjogJ0F1dGggU2VydmljZSBBTEIgRE5TIE5hbWUnLFxyXG4gICAgICAgIH0pO1xyXG5cclxuICAgIH0gXHJcblxyXG5cclxufVxyXG5cclxuIl19