/**
 * Created by benyue.liu on 2016/10/25.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Table,Spin,Input} from 'antd';

class IssueProcessTable extends Component {

    constructor(props){
        super(props);
        this.state = {

        };
    }

    render(){
        const {lang,style} = this.props;
        let tableStyle = {
            height: 400
        };
        if(style && style instanceof Object){
            tableStyle = Object.assign({},tableStyle,style);
        }
        const columns = [{
            title: lang.title,
            dataIndex: 'name'
        },{
            title: lang.type,
            dataIndex: 'type'
        },{
            title: lang.state,
            dataIndex: 'state'
        },{
            title: lang.carType,
            dataIndex: 'model'
        },{
            title: lang.site,
            dataIndex: 'site'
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
        const dataSource = [];
        return (
            <Table columns={columns} size='middle' bodyStyle={tableStyle} useFixedHeader={true} dataSource={dataSource} scroll={{x:true,y:true}} pagination={false}>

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
                dataSource.push();
            });
        }
        return dataSource;
    }
}

export default reduxUtility.connectComponent({
    component: IssueProcessTable,
    stateProps: [
        'lang'
    ],
    actionProps: [
    ]
});