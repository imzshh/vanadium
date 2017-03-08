/**
 * Created by benyue.liu on 2016/5/20.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,Row,Col,Spin,message,Table,Modal} from 'antd';
import {recoverDimension} from '../apis/dimensionsApi';

const confirm = Modal.confirm;

class DeletedMonitoringTable extends Component {

    render(){
        let {lang,dimensions} = this.props;
        if(!dimensions){
            return (
                <div className='v-init-loading'>
                    {lang.pleaseWaitLoadingData} <Spin />
                </div>
            )
        }
        let columns = [{
            title:lang.monitoringName,
            dataIndex:'name',
            width: 100
        },{
            title:lang.description,
            dataIndex:'description',
            width: 150
        },{
            title:lang.deleteTime,
            dataIndex:'deletedAt',
            width: 150
        },{
            title: lang.operation,
            width: 80,
            render: this.handleClick.bind(this)
        }];
        const bodyStyle = {
            height: 300,
            overflow:'auto'
        };
        let dataSource = this.handleFormatFeatures(dimensions);
        let tableParams = {
            dataSource: [],
            columns: columns
        };
        if(dataSource && dataSource.length){
            tableParams = {
                dataSource: dataSource,
                columns: columns,
                bodyStyle: bodyStyle,
                scroll: {x:480,y:bodyStyle.height}
            };
        }
        return(
            <Modal maskClosable={false} title={lang.deletedMonitoring} visible={this.props.DeletedMonitoringVisible}
                   footer={[]} onCancel={this.handleDeletedMonitoringCancel.bind(this)}>
                <Table {...tableParams} size='middle' pagination={false} style={{height: 340}}/>
            </Modal>
        )
    }

    handleClick(text,data,index){
        const {lang} = this.props;
        return  <a onClick={this.recoverDimensions.bind(this,text,data,index)}>{lang.recovery}</a>;
    }

    recoverDimensions(text,data,index){
        let {lang} = this.props;
        if(data.key){
            recoverDimension(data.key).then(({response,body}) => {
                message.success(lang.recoverSuccessfully);
            }).then(() => {
                if(this.props.onGetFeatures){
                    this.props.onGetFeatures();
                }
            }).catch(err => {
                this.props.setError(err);
            });
        }
        return false;
    }

    handleFormatFeatures(dimensions){
        let dataSource = [];
        if(dimensions){
            dimensions.forEach(dimension => {
                let obj ={};
                let delDate = dimension.deletedAt;
                if(delDate){
                    let date = delDate.split('T');
                    let time = date[1].split('.');
                    delDate = date[0] + ' ' + time[0];
                }
                obj.name = dimension.name;
                obj.key = dimension.id;
                obj.description = dimension.description;
                obj.deletedAt = delDate;
                dataSource.push(obj);
            });
        }
        return dataSource;
    }

    handleDeletedMonitoringCancel(){
        const {onShowModal} = this.props;
        if(onShowModal){
            onShowModal(false);
        }
    }
}

export default reduxUtility.connectComponent({
    component: DeletedMonitoringTable,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});