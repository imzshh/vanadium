/**
 * Created by Administrator on 2016-7-22.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,message,Modal,Table} from 'antd';

class StatisticParamsModal extends Component {

    constructor(props){
        super(props);
        this.state = {
            selectedRowKeys: []
        }
    }

    render(){
        const {visible,lang} = this.props;
        const {selectedRowKeys} = this.state;
        const columns = [{
            dataIndex: 'name'
        }];
        const dataSource = [{
            key: 'cp',
            name: 'CP'
        },{
            key: 'cpk',
            name: 'CPK'
        },{
            key: 'pp',
            name: 'PP'
        },{
            key: 'ppk',
            name: 'PPK'
        },{
            key: 'sixSigma',
            name: '6σ'
        },{
            key: 'range',
            name: 'Range'
        },{
            key: 'lastBuild',
            name: 'Last Build'
        },{
            key: 'spec',
            name: '% in Spec'
        }];
        const rowSelection = {
            selectedRowKeys: selectedRowKeys,
            onChange: this.handleTableRowsSelectedChange.bind(this)
        };
        return (
            <Modal title={lang.statisticParams} visible={visible} onOk={this.handleSelectedOk.bind(this)} onCancel={this.handleHideModal.bind(this)}>
                <Table style={{margin: '-16px -12px'}} rowSelection={rowSelection} dataSource={dataSource} columns={columns} showHeader={false} pagination={false}
                       onRowClick={this.handlerRowClick.bind(this)}></Table>
            </Modal>
        )
    }

    handleTableRowsSelectedChange(selectedRowKeys,selectedRows){
        this.setState({
            selectedRowKeys: selectedRowKeys
        });
    }

    handlerRowClick(data,index) {
        const {selectedRowKeys} = this.state;
        let keys = [],isAdd = true;
        selectedRowKeys.forEach(key => {
            if(data.key == key){
                isAdd = false;
            }else{
                keys.push(key);
            }
        });
        if(isAdd){
            keys.push(data.key);
        }
        this.setState({
            selectedRowKeys: keys
        });
    }

    handleSelectedOk(){
        if(this.props.onChange){
            const {selectedRowKeys} = this.state;
            this.props.onChange(selectedRowKeys);
        }
        if(this.props.onIsShowModal){
            this.props.onIsShowModal(false);
        }
    }

    handleHideModal(){
        if(this.props.onIsShowModal){
            this.props.onIsShowModal(false);
        }
    }
}

export default reduxUtility.connectComponent({
    component: StatisticParamsModal,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});