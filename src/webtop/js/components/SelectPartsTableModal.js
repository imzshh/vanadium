/**
 * Created by benyue.liu on 2016/10/20.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';

import ModalControl from './ModalControl';
import { Modal, Button, Table, message } from 'antd';

class SelectPartsTableModal extends Component {
    constructor(props) {
        super(props);
        this.state = {
            selectedKeys: [],
            selectedRows: [],
        };
    }

    render() {
        const { lang, visible, data, tableHeight } = this.props;
        const { selectedKeys } = this.state;
        const columns = [
            {
                title: lang.part,
                dataIndex: 'name',
            },
        ];
        let dataSource = [],
            height = 400;
        if (data && data.length) {
            dataSource = data;
        }
        if (tableHeight) {
            height = tableHeight;
        }
        const rowSelection = {
            selectedRowKeys: selectedKeys,
            onChange: this.handlePartsChange.bind(this),
        };
        let tableParams = {
            columns: columns,
            dataSource: [],
        };
        if (dataSource && dataSource.length) {
            tableParams = {
                columns: columns,
                dataSource: dataSource,
                scroll: { y: height },
                bodyStyle: { height: height },
            };
        }
        return (
            <ModalControl
                maskClosable={false}
                title={lang.selectPart}
                visible={visible}
                onOk={this.handleSureSelectedPart.bind(this)}
                onCancel={this.handleCancelModal.bind(this)}
            >
                <Table rowSelection={rowSelection} {...tableParams} pagination={false} size="middle" style={{ height: height + 40 }}></Table>
            </ModalControl>
        );
    }

    componentWillMount() {
        const { value } = this.props;
        this.setState({
            selectedKeys: value ? value : [],
        });
    }

    componentWillReceiveProps(nextProps) {
        const { value } = nextProps;
        if (value != this.props.value) {
            this.setState({
                selectedKeys: value ? value : [],
            });
        }
    }

    handlePartsChange(keys, rows) {
        this.setState({
            selectedRows: rows,
            selectedKeys: keys,
        });
    }

    handleSureSelectedPart() {
        const { onShowModal, onSelect } = this.props;
        const { selectedKeys, selectedRows } = this.state;
        if (onSelect) {
            onSelect(selectedKeys, selectedRows);
        }
        if (onShowModal) {
            onShowModal(false);
        }
    }

    handleCancelModal() {
        const { onShowModal } = this.props;
        if (onShowModal) {
            onShowModal(false);
        }
    }
}

export default reduxUtility.connectComponent({
    component: SelectPartsTableModal,
    stateProps: ['lang'],
    actionProps: [],
});
