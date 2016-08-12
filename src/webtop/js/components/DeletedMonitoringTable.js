/**
 * Created by benyue.liu on 2016/5/20.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,Row,Col,Spin,message,Table,Modal} from 'antd';
import {listDeletedFeatures,recoverFeature} from '../apis/modelApi';

const confirm = Modal.confirm;

class DeletedMonitoringTable extends Component {

    render(){
        let {lang,features} = this.props;
        if(!features){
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
        let dataSource = this.handleFormatFeatures(features);

        return(
            <Modal title={lang.deletedMonitoring} visible={this.props.DeletedMonitoringVisible}
                   footer={[]} onCancel={this.handleDeletedMonitoringCancel.bind(this)}>
                <Table bodyStyle={bodyStyle} dataSource={dataSource} columns={columns} size='middle' scroll={{x:true,y:200}} pagination={false}/>
            </Modal>
        )
    }

    handleClick(text,data,index){
        const {lang} = this.props;
        return  <a onClick={this.recoverFeatures.bind(this,text,data,index)}>{lang.recovery}</a>;
    }

    recoverFeatures(text,data,index){
        let {lang} = this.props;
        if(data.key){
            recoverFeature(data.key).then(({response,body}) => {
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

    handleFormatFeatures(features){
        let dataSource = [];
        if(features){
            features.forEach(feature => {
                let dimensions = feature.dimensions;
                dimensions.forEach(dimension => {
                    let obj ={};
                    let delDate = dimension.deletedAt;
                    if(delDate){
                        let date = delDate.split('T');
                        let time = date[1].split('.');
                        delDate = date[0] + ' ' + time[0];
                    }
                    obj.name = feature.name;
                    if(dimension.name){
                        obj.name = feature.name + '[' + dimension.name + ']';
                    }
                    obj.key = dimension.id;
                    obj.description = dimension.description;
                    obj.deletedAt = delDate;
                    dataSource.push(obj);
                });
            });
        }
        return dataSource;
    }

    handleDeletedMonitoringCancel(){
        this.props.onDisplay(false);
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