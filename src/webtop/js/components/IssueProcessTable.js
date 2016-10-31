/**
 * Created by benyue.liu on 2016/10/25.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as typeUtility from '../utilities/typeUtility';
import * as jsonUtility from '../utilities/jsonUtility';
import {Table,Spin,Tooltip,Input,Modal,message} from 'antd';

const confirm = Modal.confirm;

import * as issueApi from '../apis/issueApi';

class IssueProcessTable extends Component {

    constructor(props){
        super(props);
        this.state = {
            dataSource: [],
            selectedKey: ''
        };
    }

    render(){
        const {lang,style,cancel} = this.props;
        const {dataSource} = this.state;
        let tableStyle = {
            height: 400
        };
        const spanStyle = {
            color: '#2db7f5',
            cursor: 'pointer'
        };
        if(style && style instanceof Object){
            tableStyle = Object.assign({},tableStyle,style);
        }
        const columns = [{
            title: lang.title,
            dataIndex: 'title',
            render: (item,data,index) => {
                return <Tooltip title={data.title}>
                    <span className="v-text-overflow">{data.title}</span>
                </Tooltip>;
            },
            width: cancel ? '10%': '15%'
        },{
            title: lang.type,
            dataIndex: 'type',
            width: '10%'
        },{
            title: lang.state,
            dataIndex: 'state',
            width: '10%'
        },{
            title: lang.part,
            dataIndex: 'part',
            render: (item,data,index) => {
                return <Tooltip title={data.part}>
                    <span className="v-text-overflow">{data.part}</span>
                </Tooltip>;
            },
            width: cancel ? '10%': '15%'
        },{
            title: lang.shop,
            dataIndex: 'shop',
            width: '10%'
        },{
            title: lang.raisePerson,
            dataIndex: 'raisePerson',
            width: '10%'
        },{
            title: lang.analyzePerson,
            dataIndex: 'analyzePerson',
            width: '10%'
        },{
            title: lang.solvePerson,
            dataIndex: 'solvePerson',
            width: '10%'
        },{
            title: lang.verifyPerson,
            dataIndex: 'verifyPerson',
            width: '10%'
        }];
        if(cancel){
            columns.push({
                render: (item,data,index) => {
                    return <span>
                    <span style={spanStyle} onClick={this.handleCancelIssueProcessClick.bind(this,data)}>{lang.cancel}</span>
                    <span className="ant-divider" />
                    <span style={spanStyle} onClick={this.handleEditIssueProcessClick.bind(this,data)}>{lang.view}</span>
                </span>;
                },
            });
        }
        return (
            <Table columns={columns} size='middle' bodyStyle={tableStyle} useFixedHeader={true} dataSource={dataSource} scroll={{x:true,y:true}} pagination={false}
                   rowClassName={this.settingRowStyle.bind(this)}>

            </Table>
        )
    }

    componentWillMount(){
        const {data} = this.props;
        if(data){
            this.initTableDataSource(data);
        }
    }

    componentDidMount(){
        this.isMountedFlag = true;
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    componentWillReceiveProps(nextProps){
        const {data} = nextProps;
        if(data != this.props.data){
            this.initTableDataSource(data);
        }
    }

    initTableDataSource(data){
        let dataSource = [];
        if(data && data.length){
            data.forEach(item => {
                const issueObj = {
                    key: item.id,
                    title: item.title,
                    state: this.setStateDescribe(item.state)
                };
                let detail = item.detail;
                if (detail && typeUtility.isString(detail)) {
                    detail = jsonUtility.parse(detail);
                }
                if(detail){
                    const {partNames,shopName} = this.getShopNameAndPartNamesByIds(detail.shopId,detail.parts);
                    issueObj.raisePerson = this.getOperatorNameByUserId(detail.raisePersonId);
                    issueObj.analyzePerson = this.getOperatorNameByUserId(detail.analyzePersonId);
                    issueObj.solvePerson = this.getOperatorNameByUserId(detail.solvePersonId);
                    issueObj.verifyPerson = this.getOperatorNameByUserId(detail.verifyPersonId);
                    issueObj.type = detail.issueType;
                    issueObj.shop = shopName;
                    issueObj.part = partNames.join(',');
                }
                dataSource.push(issueObj);
            });
        }
        this.setState({
            dataSource: dataSource
        });
    }

    handleCancelIssueProcessClick(data){
        const {lang} = this.props;
        let title = data.title + '...';
        if(data.title && data.title.length > 5){
            title = data.title.substring(0,5) + '...';
        }
        confirm({
            title: lang.sureCancelIssue(title),
            onOk:() => {
                issueApi.deleteIssue(data.key).then(({request,body}) => {
                    if(this.isMountedFlag){
                        message.success(lang.cancelSuccessfully);
                    }
                }).catch(err => {
                    if(this.isMountedFlag){
                        this.props.setError(err);
                    }
                });
            },
            onCancel() {},
        });
    }

    handleEditIssueProcessClick(data){
        const {onRowClick} = this.props;
        this.setState({
            selectedKey: data.key
        },() => {
            if(onRowClick){
                onRowClick(data);
            }
        });
    }

    settingRowStyle(value){
        const {selectedKey} = this.state;
        let className = '';
        if(selectedKey == value.key){
            className = 'v-table-tr';
        }
        return className;
    }

    getOperatorNameByUserId(userId){
        const {users} = this.props;
        let operatorName = '';
        if(userId && users && users.count()){
            users.map(user => {
                if(userId == user.get('id')){
                    operatorName = user.get('account');
                }
            });
        }
        return operatorName;
    }

    getShopNameAndPartNamesByIds(shopId,parts){
        const {groups} = this.props;
        if(!groups || !groups.count()){
            return [];
        }
        let partNames = [],shopName = '',self = this;
        function trimParts(groups) {
            groups.forEach(group => {
                const type = group.get('type'),
                    id = group.get('id'),
                    subGroups = group.get('subGroups');
                if(type == 'shop' && shopId == id){
                    shopName = group.get('code');
                }
                if(type == 'part' && self.isExistPart(parts,id)){
                    partNames.push(group.get('code'));
                }
                if(subGroups){
                    trimParts(subGroups);
                }
            });
        }
        trimParts(groups);
        return {partNames,shopName};
    }

    isExistPart(parts,partId){
        let isExist = false;
        if(!parts || !parts.length || !partId){
            return isExist;
        }
        parts.forEach(part => {
            if(part.id == partId){
                isExist = true;
            }
        });
        return isExist;
    }

    setStateDescribe(state){
        const {lang} = this.props;
        let stateDescribe = lang.waitRaise;
        switch (state){
            case 1:
                stateDescribe = lang.waitRaise;
                break;
            case 2:
                stateDescribe = lang.raising;
                break;
            case 4:
                stateDescribe = lang.waitAnalyze;
                break;
            case 8:
                stateDescribe = lang.analyzing;
                break;
            case 16:
                stateDescribe = lang.waitSolve;
                break;
            case 32:
                stateDescribe = lang.solving;
                break;
            case 64:
                stateDescribe = lang.waitVerify;
                break;
            case 128:
                stateDescribe = lang.verifying;
                break;
            case 256:
                stateDescribe = lang.completed;
                break;
            case 512:
                stateDescribe = lang.archived;
                break;
            case 1024:
                stateDescribe = lang.canceled;
                break;
            default:
                stateDescribe = lang.waitRaise;
                break;
        }
        return stateDescribe;
    }
}

export default reduxUtility.connectComponent({
    component: IssueProcessTable,
    stateProps: [
        'lang',
        'users',
        'groups'
    ],
    actionProps: [
        'setError'
    ]
});