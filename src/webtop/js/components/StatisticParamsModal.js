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
            key: 'CP',
            name: 'CP'
        },{
            key: 'CPK',
            name: 'CPK'
        },{
            key: 'PP',
            name: 'PP'
        },{
            key: 'PPK',
            name: 'PPK'
        },{
            key: 'sixSigma',
            name: '6σ'
        },{
            key: 'RNG',
            name: 'Range'
        },{
            key: 'LST',
            name: 'Last Build'
        },{
            key: 'ACC',
            name: '% in Spec'
        }];
        const rowSelection = {
            selectedRowKeys: selectedRowKeys,
            onChange: this.handleTableRowsSelectedChange.bind(this)
        };
        let tableParams = {
            columns: columns,
            dataSource: []
        };
        if(dataSource && dataSource.length){
            tableParams = {
                columns: columns,
                dataSource: dataSource,
            };
        }
        return (
            <Modal maskClosable={false} title={lang.statisticParams} visible={visible} onOk={this.handleSelectedOk.bind(this)} onCancel={this.handleHideModal.bind(this)}>
                <Table rowSelection={rowSelection} {...tableParams} showHeader={false} pagination={false}
                       onRowClick={this.handlerRowClick.bind(this)}></Table>
            </Modal>
        )
    }

    componentWillMount(){
        const {data} = this.props;
        this.setState({
            selectedRowKeys: data
        });
    }

    shouldComponentUpdate(nextProps,nextState){
        const {visible} = this.props;
        const {selectedRowKeys} = this.state;
        return visible != nextProps.visible || selectedRowKeys != nextState.selectedRowKeys;
    }

    handleTableRowsSelectedChange(selectedRowKeys,selectedRows){
        if(selectedRowKeys.length > 4){
            return;
        }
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
            if(selectedRowKeys.length < 4){
                keys.push(data.key);
            }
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