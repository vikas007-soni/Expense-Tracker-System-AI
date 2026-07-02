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
exports.ExpenseTrackerServicesDeployStack = void 0;
const cdk = __importStar(require("aws-cdk-lib"));
const aws_ec2_1 = require("aws-cdk-lib/aws-ec2");
class ExpenseTrackerServicesDeployStack extends cdk.Stack {
    constructor(scope, id, props) {
        super(scope, id, props);
        // Create VPC
        const vpc = new aws_ec2_1.Vpc(this, "myVPC", {
            vpcName: "expenseTracker",
            cidr: "10.0.0.0/16",
            maxAzs: 2,
            natGateways: 2,
            createInternetGateway: false,
            subnetConfiguration: [
                {
                    cidrMask: 24,
                    name: 'public-subnet',
                    subnetType: aws_ec2_1.SubnetType.PUBLIC,
                },
                {
                    cidrMask: 24,
                    name: 'private-subnet',
                    subnetType: aws_ec2_1.SubnetType.PRIVATE_WITH_EGRESS,
                }
            ]
        });
        const internetGateway = new aws_ec2_1.CfnInternetGateway(this, 'InternetGateway');
        new aws_ec2_1.CfnVPCGatewayAttachment(this, 'MyUniqueVPCGatewayAttachment', {
            vpcId: vpc.vpcId,
            internetGatewayId: internetGateway.ref,
        });
        // NAT Gateways
        const natGatewayOne = new aws_ec2_1.CfnNatGateway(this, 'NatGatewayOne', {
            subnetId: vpc.publicSubnets[0].subnetId,
            allocationId: new aws_ec2_1.CfnEIP(this, 'EIPForNatGatewayOne').attrAllocationId,
        });
        const natGatewayTwo = new aws_ec2_1.CfnNatGateway(this, 'NatGatewayTwo', {
            subnetId: vpc.publicSubnets[1].subnetId,
            allocationId: new aws_ec2_1.CfnEIP(this, 'EIPForNatGatewayTwo').attrAllocationId,
        });
        // Route for private subnets to NAT Gateways
        vpc.privateSubnets.forEach((subnet, index) => {
            new aws_ec2_1.CfnRoute(this, `PrivateRouteToNatGateway-${index}`, {
                routeTableId: subnet.routeTable.routeTableId,
                destinationCidrBlock: '0.0.0.0/0',
                natGatewayId: index === 0 ? natGatewayOne.ref : natGatewayTwo.ref,
            });
        });
        // Route for public subnets to Internet Gateway
        vpc.publicSubnets.forEach((subnet, index) => {
            new aws_ec2_1.CfnRoute(this, `PublicRouteToInternetGateway-${index}`, {
                routeTableId: subnet.routeTable.routeTableId,
                destinationCidrBlock: '0.0.0.0/0',
                gatewayId: internetGateway.ref
            });
        });
        new cdk.aws_ssm.StringParameter(this, 'VpcIdExport', {
            parameterName: 'VpcId',
            stringValue: vpc.vpcId
        });
        vpc.publicSubnets.forEach((subnet, index) => {
            new cdk.aws_ssm.StringParameter(this, `PublicSubnetExport-${index}`, {
                parameterName: `PublicSubnet-${index}`,
                stringValue: subnet.subnetId
            });
        });
        vpc.privateSubnets.forEach((subnet, index) => {
            new cdk.aws_ssm.StringParameter(this, `PrivateSubnetExport-${index}`, {
                parameterName: `PrivateSubnet-${index}`,
                stringValue: subnet.subnetId
            });
        });
    }
}
exports.ExpenseTrackerServicesDeployStack = ExpenseTrackerServicesDeployStack;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiZXhwZW5zZV90cmFja2VyX3NlcnZpY2VzX2RlcGxveS1zdGFjay5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbImV4cGVuc2VfdHJhY2tlcl9zZXJ2aWNlc19kZXBsb3ktc3RhY2sudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUEsaURBQW1DO0FBQ25DLGlEQUFvSTtBQUdwSSxNQUFhLGlDQUFrQyxTQUFRLEdBQUcsQ0FBQyxLQUFLO0lBQzlELFlBQVksS0FBZ0IsRUFBRSxFQUFVLEVBQUUsS0FBc0I7UUFDOUQsS0FBSyxDQUFDLEtBQUssRUFBRSxFQUFFLEVBQUUsS0FBSyxDQUFDLENBQUM7UUFFeEIsYUFBYTtRQUNiLE1BQU0sR0FBRyxHQUFHLElBQUksYUFBRyxDQUFDLElBQUksRUFBRSxPQUFPLEVBQUU7WUFDakMsT0FBTyxFQUFFLGdCQUFnQjtZQUN6QixJQUFJLEVBQUUsYUFBYTtZQUNuQixNQUFNLEVBQUUsQ0FBQztZQUNULFdBQVcsRUFBRSxDQUFDO1lBQ2QscUJBQXFCLEVBQUUsS0FBSztZQUM1QixtQkFBbUIsRUFBRTtnQkFDbkI7b0JBQ0UsUUFBUSxFQUFFLEVBQUU7b0JBQ1osSUFBSSxFQUFFLGVBQWU7b0JBQ3JCLFVBQVUsRUFBRSxvQkFBVSxDQUFDLE1BQU07aUJBQzlCO2dCQUNEO29CQUNFLFFBQVEsRUFBRSxFQUFFO29CQUNaLElBQUksRUFBRSxnQkFBZ0I7b0JBQ3RCLFVBQVUsRUFBRSxvQkFBVSxDQUFDLG1CQUFtQjtpQkFDM0M7YUFDRjtTQUNGLENBQUMsQ0FBQztRQUdILE1BQU0sZUFBZSxHQUFHLElBQUksNEJBQWtCLENBQUMsSUFBSSxFQUFFLGlCQUFpQixDQUFDLENBQUM7UUFDeEUsSUFBSSxpQ0FBdUIsQ0FBQyxJQUFJLEVBQUUsOEJBQThCLEVBQUU7WUFDaEUsS0FBSyxFQUFFLEdBQUcsQ0FBQyxLQUFLO1lBQ2hCLGlCQUFpQixFQUFFLGVBQWUsQ0FBQyxHQUFHO1NBQ3ZDLENBQUMsQ0FBQztRQUVILGVBQWU7UUFDZixNQUFNLGFBQWEsR0FBRyxJQUFJLHVCQUFhLENBQUMsSUFBSSxFQUFFLGVBQWUsRUFBRTtZQUM3RCxRQUFRLEVBQUUsR0FBRyxDQUFDLGFBQWEsQ0FBQyxDQUFDLENBQUMsQ0FBQyxRQUFRO1lBQ3ZDLFlBQVksRUFBRSxJQUFJLGdCQUFNLENBQUMsSUFBSSxFQUFFLHFCQUFxQixDQUFDLENBQUMsZ0JBQWdCO1NBQ3ZFLENBQUMsQ0FBQztRQUVILE1BQU0sYUFBYSxHQUFHLElBQUksdUJBQWEsQ0FBQyxJQUFJLEVBQUUsZUFBZSxFQUFFO1lBQzdELFFBQVEsRUFBRSxHQUFHLENBQUMsYUFBYSxDQUFDLENBQUMsQ0FBQyxDQUFDLFFBQVE7WUFDdkMsWUFBWSxFQUFFLElBQUksZ0JBQU0sQ0FBQyxJQUFJLEVBQUUscUJBQXFCLENBQUMsQ0FBQyxnQkFBZ0I7U0FDdkUsQ0FBQyxDQUFDO1FBRUgsNENBQTRDO1FBQzVDLEdBQUcsQ0FBQyxjQUFjLENBQUMsT0FBTyxDQUFDLENBQUMsTUFBTSxFQUFFLEtBQUssRUFBRSxFQUFFO1lBQzNDLElBQUksa0JBQVEsQ0FBQyxJQUFJLEVBQUUsNEJBQTRCLEtBQUssRUFBRSxFQUFFO2dCQUN0RCxZQUFZLEVBQUUsTUFBTSxDQUFDLFVBQVUsQ0FBQyxZQUFZO2dCQUM1QyxvQkFBb0IsRUFBRSxXQUFXO2dCQUNqQyxZQUFZLEVBQUUsS0FBSyxLQUFLLENBQUMsQ0FBQyxDQUFDLENBQUMsYUFBYSxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUMsYUFBYSxDQUFDLEdBQUc7YUFDbEUsQ0FBQyxDQUFDO1FBQ0wsQ0FBQyxDQUFDLENBQUM7UUFFSCwrQ0FBK0M7UUFDL0MsR0FBRyxDQUFDLGFBQWEsQ0FBQyxPQUFPLENBQUMsQ0FBQyxNQUFNLEVBQUUsS0FBSyxFQUFFLEVBQUU7WUFDMUMsSUFBSSxrQkFBUSxDQUFDLElBQUksRUFBRSxnQ0FBZ0MsS0FBSyxFQUFFLEVBQUU7Z0JBQzFELFlBQVksRUFBRSxNQUFNLENBQUMsVUFBVSxDQUFDLFlBQVk7Z0JBQzVDLG9CQUFvQixFQUFFLFdBQVc7Z0JBQ2pDLFNBQVMsRUFBRSxlQUFlLENBQUMsR0FBRzthQUMvQixDQUFDLENBQUM7UUFDTCxDQUFDLENBQUMsQ0FBQztRQUVILElBQUksR0FBRyxDQUFDLE9BQU8sQ0FBQyxlQUFlLENBQUMsSUFBSSxFQUFFLGFBQWEsRUFBRTtZQUNuRCxhQUFhLEVBQUUsT0FBTztZQUN0QixXQUFXLEVBQUUsR0FBRyxDQUFDLEtBQUs7U0FDdkIsQ0FBQyxDQUFBO1FBRUYsR0FBRyxDQUFDLGFBQWEsQ0FBQyxPQUFPLENBQUMsQ0FBQyxNQUFNLEVBQUUsS0FBSyxFQUFDLEVBQUU7WUFDekMsSUFBSSxHQUFHLENBQUMsT0FBTyxDQUFDLGVBQWUsQ0FBQyxJQUFJLEVBQUUsc0JBQXNCLEtBQUssRUFBRSxFQUFFO2dCQUNuRSxhQUFhLEVBQUUsZ0JBQWdCLEtBQUssRUFBRTtnQkFDdEMsV0FBVyxFQUFFLE1BQU0sQ0FBQyxRQUFRO2FBQzdCLENBQUMsQ0FBQTtRQUNKLENBQUMsQ0FBQyxDQUFBO1FBRUYsR0FBRyxDQUFDLGNBQWMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxNQUFNLEVBQUUsS0FBSyxFQUFDLEVBQUU7WUFDMUMsSUFBSSxHQUFHLENBQUMsT0FBTyxDQUFDLGVBQWUsQ0FBQyxJQUFJLEVBQUUsdUJBQXVCLEtBQUssRUFBRSxFQUFFO2dCQUNwRSxhQUFhLEVBQUUsaUJBQWlCLEtBQUssRUFBRTtnQkFDdkMsV0FBVyxFQUFFLE1BQU0sQ0FBQyxRQUFRO2FBQzdCLENBQUMsQ0FBQTtRQUNKLENBQUMsQ0FBQyxDQUFBO0lBRUosQ0FBQztDQUNGO0FBakZELDhFQWlGQyIsInNvdXJjZXNDb250ZW50IjpbImltcG9ydCAqIGFzIGNkayBmcm9tICdhd3MtY2RrLWxpYic7XG5pbXBvcnQgeyBDZm5FSVAsIENmbkludGVybmV0R2F0ZXdheSwgQ2ZuTmF0R2F0ZXdheSwgQ2ZuUm91dGUsIENmblZQQ0dhdGV3YXlBdHRhY2htZW50LCBTdWJuZXRUeXBlLCBWcGMgfSBmcm9tICdhd3MtY2RrLWxpYi9hd3MtZWMyJztcbmltcG9ydCB7IENvbnN0cnVjdCB9IGZyb20gJ2NvbnN0cnVjdHMnO1xuXG5leHBvcnQgY2xhc3MgRXhwZW5zZVRyYWNrZXJTZXJ2aWNlc0RlcGxveVN0YWNrIGV4dGVuZHMgY2RrLlN0YWNrIHtcbiAgY29uc3RydWN0b3Ioc2NvcGU6IENvbnN0cnVjdCwgaWQ6IHN0cmluZywgcHJvcHM/OiBjZGsuU3RhY2tQcm9wcykge1xuICAgIHN1cGVyKHNjb3BlLCBpZCwgcHJvcHMpO1xuXG4gICAgLy8gQ3JlYXRlIFZQQ1xuICAgIGNvbnN0IHZwYyA9IG5ldyBWcGModGhpcywgXCJteVZQQ1wiLCB7XG4gICAgICB2cGNOYW1lOiBcImV4cGVuc2VUcmFja2VyXCIsXG4gICAgICBjaWRyOiBcIjEwLjAuMC4wLzE2XCIsXG4gICAgICBtYXhBenM6IDIsXG4gICAgICBuYXRHYXRld2F5czogMixcbiAgICAgIGNyZWF0ZUludGVybmV0R2F0ZXdheTogZmFsc2UsIFxuICAgICAgc3VibmV0Q29uZmlndXJhdGlvbjogW1xuICAgICAgICB7XG4gICAgICAgICAgY2lkck1hc2s6IDI0LFxuICAgICAgICAgIG5hbWU6ICdwdWJsaWMtc3VibmV0JyxcbiAgICAgICAgICBzdWJuZXRUeXBlOiBTdWJuZXRUeXBlLlBVQkxJQyxcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIGNpZHJNYXNrOiAyNCxcbiAgICAgICAgICBuYW1lOiAncHJpdmF0ZS1zdWJuZXQnLFxuICAgICAgICAgIHN1Ym5ldFR5cGU6IFN1Ym5ldFR5cGUuUFJJVkFURV9XSVRIX0VHUkVTUyxcbiAgICAgICAgfVxuICAgICAgXVxuICAgIH0pO1xuXG5cbiAgICBjb25zdCBpbnRlcm5ldEdhdGV3YXkgPSBuZXcgQ2ZuSW50ZXJuZXRHYXRld2F5KHRoaXMsICdJbnRlcm5ldEdhdGV3YXknKTtcbiAgICBuZXcgQ2ZuVlBDR2F0ZXdheUF0dGFjaG1lbnQodGhpcywgJ015VW5pcXVlVlBDR2F0ZXdheUF0dGFjaG1lbnQnLCB7XG4gICAgICB2cGNJZDogdnBjLnZwY0lkLFxuICAgICAgaW50ZXJuZXRHYXRld2F5SWQ6IGludGVybmV0R2F0ZXdheS5yZWYsXG4gICAgfSk7XG5cbiAgICAvLyBOQVQgR2F0ZXdheXNcbiAgICBjb25zdCBuYXRHYXRld2F5T25lID0gbmV3IENmbk5hdEdhdGV3YXkodGhpcywgJ05hdEdhdGV3YXlPbmUnLCB7XG4gICAgICBzdWJuZXRJZDogdnBjLnB1YmxpY1N1Ym5ldHNbMF0uc3VibmV0SWQsXG4gICAgICBhbGxvY2F0aW9uSWQ6IG5ldyBDZm5FSVAodGhpcywgJ0VJUEZvck5hdEdhdGV3YXlPbmUnKS5hdHRyQWxsb2NhdGlvbklkLFxuICAgIH0pO1xuXG4gICAgY29uc3QgbmF0R2F0ZXdheVR3byA9IG5ldyBDZm5OYXRHYXRld2F5KHRoaXMsICdOYXRHYXRld2F5VHdvJywge1xuICAgICAgc3VibmV0SWQ6IHZwYy5wdWJsaWNTdWJuZXRzWzFdLnN1Ym5ldElkLFxuICAgICAgYWxsb2NhdGlvbklkOiBuZXcgQ2ZuRUlQKHRoaXMsICdFSVBGb3JOYXRHYXRld2F5VHdvJykuYXR0ckFsbG9jYXRpb25JZCxcbiAgICB9KTtcblxuICAgIC8vIFJvdXRlIGZvciBwcml2YXRlIHN1Ym5ldHMgdG8gTkFUIEdhdGV3YXlzXG4gICAgdnBjLnByaXZhdGVTdWJuZXRzLmZvckVhY2goKHN1Ym5ldCwgaW5kZXgpID0+IHtcbiAgICAgIG5ldyBDZm5Sb3V0ZSh0aGlzLCBgUHJpdmF0ZVJvdXRlVG9OYXRHYXRld2F5LSR7aW5kZXh9YCwge1xuICAgICAgICByb3V0ZVRhYmxlSWQ6IHN1Ym5ldC5yb3V0ZVRhYmxlLnJvdXRlVGFibGVJZCxcbiAgICAgICAgZGVzdGluYXRpb25DaWRyQmxvY2s6ICcwLjAuMC4wLzAnLFxuICAgICAgICBuYXRHYXRld2F5SWQ6IGluZGV4ID09PSAwID8gbmF0R2F0ZXdheU9uZS5yZWYgOiBuYXRHYXRld2F5VHdvLnJlZixcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgLy8gUm91dGUgZm9yIHB1YmxpYyBzdWJuZXRzIHRvIEludGVybmV0IEdhdGV3YXlcbiAgICB2cGMucHVibGljU3VibmV0cy5mb3JFYWNoKChzdWJuZXQsIGluZGV4KSA9PiB7XG4gICAgICBuZXcgQ2ZuUm91dGUodGhpcywgYFB1YmxpY1JvdXRlVG9JbnRlcm5ldEdhdGV3YXktJHtpbmRleH1gLCB7XG4gICAgICAgIHJvdXRlVGFibGVJZDogc3VibmV0LnJvdXRlVGFibGUucm91dGVUYWJsZUlkLFxuICAgICAgICBkZXN0aW5hdGlvbkNpZHJCbG9jazogJzAuMC4wLjAvMCcsXG4gICAgICAgIGdhdGV3YXlJZDogaW50ZXJuZXRHYXRld2F5LnJlZlxuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICBuZXcgY2RrLmF3c19zc20uU3RyaW5nUGFyYW1ldGVyKHRoaXMsICdWcGNJZEV4cG9ydCcsIHtcbiAgICAgIHBhcmFtZXRlck5hbWU6ICdWcGNJZCcsXG4gICAgICBzdHJpbmdWYWx1ZTogdnBjLnZwY0lkXG4gICAgfSlcbiAgICBcbiAgICB2cGMucHVibGljU3VibmV0cy5mb3JFYWNoKChzdWJuZXQsIGluZGV4KT0+IHtcbiAgICAgIG5ldyBjZGsuYXdzX3NzbS5TdHJpbmdQYXJhbWV0ZXIodGhpcywgYFB1YmxpY1N1Ym5ldEV4cG9ydC0ke2luZGV4fWAsIHtcbiAgICAgICAgcGFyYW1ldGVyTmFtZTogYFB1YmxpY1N1Ym5ldC0ke2luZGV4fWAsXG4gICAgICAgIHN0cmluZ1ZhbHVlOiBzdWJuZXQuc3VibmV0SWRcbiAgICAgIH0pXG4gICAgfSlcblxuICAgIHZwYy5wcml2YXRlU3VibmV0cy5mb3JFYWNoKChzdWJuZXQsIGluZGV4KT0+IHtcbiAgICAgIG5ldyBjZGsuYXdzX3NzbS5TdHJpbmdQYXJhbWV0ZXIodGhpcywgYFByaXZhdGVTdWJuZXRFeHBvcnQtJHtpbmRleH1gLCB7XG4gICAgICAgIHBhcmFtZXRlck5hbWU6IGBQcml2YXRlU3VibmV0LSR7aW5kZXh9YCxcbiAgICAgICAgc3RyaW5nVmFsdWU6IHN1Ym5ldC5zdWJuZXRJZFxuICAgICAgfSlcbiAgICB9KSBcblxuICB9XG59Il19