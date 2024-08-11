/**
 * Created by benyue.liu on 2016/5/17.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';

import DimensionList from './DimensionList';
import ModalControl from './ModalControl';
import { Select, Input, Button, Table, Modal } from 'antd';
const Option = Select.Option;

class SelectPointsForm extends Component {
    constructor(props) {
        super(props);
        this.state = {
            selectedKeys: {},
            Visible: false,
            regionId: '',
            searchValue: '',
            selectedIds: null,
            selectedRows: null,
        };
    }

    render() {
        let { lang, visible, type = 'checkbox', parts, partId } = this.props;
        let { searchValue, selectedKeys, regionId } = this.state;

        let regions = null;
        let model = parts && partId && parts.getById(partId);
        if (model) {
            regions = model.get('regions');
        }

        let loopRegions = (data) =>
            data.map((item) => {
                return (
                    <Option key={item.get('id')} value={item.get('id') + ''}>
                        {item.get('name')}
                    </Option>
                );
            });

        return (
            <ModalControl
                maskClosable={false}
                title={lang.pointSelect}
                visible={visible}
                onOk={this.handlerSelectPointsOk.bind(this)}
                okText={lang.select}
                onCancel={this.handlerSelectPointsCancel.bind(this)}
            >
                <ul className="v-top-tools">
                    <li>
                        <Select
                            allowClear={true}
                            style={{ width: '100%' }}
                            showSearch
                            optionFilterProp="children"
                            value={regionId ? regionId + '' : undefined}
                            placeholder={lang.pointRegion}
                            onChange={this.handlerSelectRegion.bind(this)}
                        >
                            {regions ? loopRegions(regions) : []}
                        </Select>
                    </li>
                    <li>
                        <Input
                            type="text"
                            style={{ width: '100%' }}
                            placeholder={lang.query}
                            value={searchValue}
                            onChange={this.handleChangeValue.bind(this)}
                        />
                    </li>
                </ul>
                <div className="v-table-no-border-bottom" style={{ height: 300 }}>
                    <DimensionList
                        partId={partId}
                        regionId={regionId}
                        type={type}
                        searchValue={searchValue}
                        selectedKeys={selectedKeys}
                        onEnter={this.handleEnterSelectedDimensionIds.bind(this)}
                        onDoubleSelect={this.handleDoubleSelectDimensionIds.bind(this)}
                        onSelect={this.handleSelectDimensionIds.bind(this)}
                    />
                </div>
            </ModalControl>
        );
    }

    componentDidMount() {
        this.initDimensionsList(this.props);
    }

    componentWillReceiveProps(nextProps) {
        const { visible, value } = nextProps;
        if (visible != this.props.visible && visible) {
            if (value && value != this.props.value) {
                this.setState({
                    selectedKeys: this.adjustValue(value),
                });
            } else if (!value) {
                this.setState({
                    selectedKeys: {},
                });
            }
        }
        if (nextProps.partId != this.props.partId) {
            this.initDimensionsList(nextProps);
        }
    }

    initDimensionsList(nowProps) {
        const { parts, partId } = nowProps;
        const { listPartsRequest } = this.props;
        if (parts) {
            reduxUtility.getModelDetailsByModelId(partId, nowProps);
        } else {
            listPartsRequest();
        }
    }

    adjustValue(value) {
        let keys = {};
        value &&
            value.forEach((item) => {
                keys[item] = true;
            });
        return keys;
    }

    handleChangeValue(e) {
        this.setState({
            searchValue: e.target.value,
        });
    }

    handlerSelectRegion(key) {
        this.setState({
            regionId: key ? parseInt(key, 10) : key,
        });
    }

    handleSelectDimensionIds(keys, ids, rows) {
        this.setState({
            selectedKeys: keys,
            selectedIds: ids,
            selectedRows: rows,
        });
    }

    handleDoubleSelectDimensionIds(keys, ids, rows) {
        const { onSelect } = this.props;
        onSelect && onSelect(ids, rows);
    }

    handleEnterSelectedDimensionIds() {
        const { onSelect } = this.props;
        const { selectedIds, selectedRows } = this.state;
        onSelect && onSelect(selectedIds, selectedRows);
    }

    handlerSelectPointsOk() {
        const { onSelect } = this.props;
        const { selectedIds, selectedRows } = this.state;
        onSelect && onSelect(selectedIds, selectedRows);
    }

    handlerSelectPointsCancel() {
        const { onCancel } = this.props;
        onCancel && onCancel();
    }
}
export default reduxUtility.connectComponent({
    component: SelectPointsForm,
    stateProps: ['lang', 'parts'],
    actionProps: ['getModelDetailRequest', 'listPartsRequest'],
});
