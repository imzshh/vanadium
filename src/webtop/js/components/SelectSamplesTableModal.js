/**
 * Created by idas on 2016/8/9.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';

import ModalControl from './ModalControl';
import { message, Table, Modal } from 'antd';

class SelectSamplesTableModal extends Component {
    constructor(props) {
        super(props);
        this.state = {
            selectedRowKeys: [],
            selectedRows: null,
        };
    }

    render() {
        const { lang, data, visible } = this.props;
        const { selectedRowKeys } = this.state;
        const columns = [
            {
                title: lang.sample,
                dataIndex: 'code',
                width: 160,
            },
        ];
        let dataSource = [];
        if (data) {
            data.forEach((item) => {
                let obj = {
                    key: item.id,
                    id: item.id,
                    code: item.code,
                };
                dataSource.push(obj);
            });
        }
        const rowSelection = {
            selectedRowKeys: selectedRowKeys,
            onChange: this.handleSelectedRows.bind(this),
        };
        let tableParams = {
            dataSource: [],
            columns: columns,
        };
        if (dataSource && dataSource.length) {
            tableParams = {
                dataSource: dataSource,
                columns: columns,
                bodyStyle: { height: 300 },
                scroll: { x: true, y: 300 },
            };
        }
        return (
            <ModalControl
                maskClosable={false}
                title={lang.samplesSelect}
                visible={visible}
                onOk={this.handleSelectedSamplesOk.bind(this)}
                onCancel={this.handleCancelModal.bind(this)}
            >
                <Table {...tableParams} rowSelection={rowSelection} size="middle" pagination={false} style={{ height: 340 }} />
            </ModalControl>
        );
    }

    componentWillReceiveProps(nextProps) {
        const { visible } = nextProps;
        if (visible != this.props.visible && visible) {
            this.setState({
                selectedRowKeys: [],
                selectedRows: null,
            });
        }
    }

    handleSelectedRows(keys, rows) {
        this.setState({
            selectedRowKeys: keys,
            selectedRows: rows,
        });
    }

    handleSelectedSamplesOk() {
        const { onSelect, showModal } = this.props;
        const { selectedRows } = this.state;
        if (onSelect) {
            let obj = null;
            if (selectedRows[0]) {
                obj = {
                    id: selectedRows[0].key,
                    code: selectedRows[0].code,
                };
            }
            onSelect(obj);
        }
        if (showModal) {
            showModal(false);
        }
    }

    handleCancelModal() {
        const { showModal } = this.props;
        if (showModal) {
            showModal(false);
        }
    }
}

export default reduxUtility.connectComponent({
    component: SelectSamplesTableModal,
    stateProps: ['lang'],
    actionProps: [],
});
