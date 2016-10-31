/**
 * Created by benyue.liu on 2016/10/25.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as typeUtility from '../utilities/typeUtility';
import * as jsonUtility from '../utilities/jsonUtility';
import {Table,Spin,Input} from 'antd';

class IssueProcessTable extends Component {

    constructor(props){
        super(props);
        this.state = {
            dataSource: [],
            selectedKey: ''
        };
    }

    render(){
        const {lang,style} = this.props;
        const {dataSource} = this.state;
        let tableStyle = {
            height: 400
        };
        if(style && style instanceof Object){
            tableStyle = Object.assign({},tableStyle,style);
        }
        const columns = [{
            title: lang.title,
            dataIndex: 'title'
        },{
            title: lang.type,
            dataIndex: 'type'
        },{
            title: lang.state,
            dataIndex: 'state'
        },{
            title: lang.part,
            dataIndex: 'part'
        },{
            title: lang.shop,
            dataIndex: 'shop'
        },{
            title: lang.raisePerson,
            dataIndex: 'raisePerson'
        },{
            title: lang.analyzePerson,
            dataIndex: 'analyzePerson'
        },{
            title: lang.solvePerson,
            dataIndex: 'solvePerson'
        },{
            title: lang.verifyPerson,
            dataIndex: 'verifyPerson'
        }];

        return (
            <Table columns={columns} size='middle' bodyStyle={tableStyle} useFixedHeader={true} dataSource={dataSource} scroll={{x:true,y:true}} pagination={false}
                   rowClassName={this.settingRowStyle.bind(this)} onRowClick={this.handleSelectRow.bind(this)}>

            </Table>
        )
    }

    componentWillMount(){
        const {data} = this.props;
        if(data){
            this.initTableDataSource(data);
        }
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
                    state: item.state,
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

    getIssueType(){

    }

    handleSelectRow(data){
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
}

export default reduxUtility.connectComponent({
    component: IssueProcessTable,
    stateProps: [
        'lang',
        'users',
        'groups'
    ],
    actionProps: [
    ]
});