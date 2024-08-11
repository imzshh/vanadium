/**
 * Created by benyue.liu on 2017/5/22.
 */
import React, { Component } from 'react';
import { getDataSourceConfig } from './dataSourceConfig/configIndex';
import * as reduxUtility from '../utilities/reduxUtility';

import ModalControl from '../components/ModalControl';
import { Modal, Select, Input, Form, message } from 'antd';
const FormItem = Form.Item;
const Option = Select.Option;
import uuid from 'node-uuid';

class AddDataSourceFormModal extends Component {
    constructor(props) {
        super(props);
        this.state = {
            dataSourceType: 'partSizePassRate',
            dataSourceName: '',
        };
    }

    render() {
        const { visible, lang } = this.props;
        const { dataSourceType, dataSourceName } = this.state;
        const formItemLayout = {
            labelCol: { span: 6 },
            wrapperCol: { span: 16 },
        };
        return (
            <ModalControl visible={visible} title={lang.data} onOk={this.handleSureSelectDataSource.bind(this)} onCancel={this.handleCancelModal.bind(this)}>
                <Form horizontal style={{ marginTop: 8 }}>
                    <FormItem {...formItemLayout} label={lang.dataSourceName} required={true}>
                        <Input value={dataSourceName} onChange={this.handleDataSourceNameChange.bind(this)} />
                    </FormItem>
                    <FormItem {...formItemLayout} label={lang.dataSource}>
                        <Select value={dataSourceType} onChange={this.handleSelectDataSourceChange.bind(this)}>
                            <Option value="partSizePassRate" key="1">
                                {lang.partSizeQualificationRateChart}
                            </Option>
                            <Option value="dimensionChart" key="2">
                                {lang.measuringData}
                            </Option>
                        </Select>
                    </FormItem>
                </Form>
            </ModalControl>
        );
    }

    handleSureSelectDataSource() {
        const { onSure, lang, dataSources } = this.props;
        const { dataSourceType, dataSourceName } = this.state;
        if (!dataSourceName) {
            message.error(lang.dataSourceNameNotNull);
            return false;
        }
        let isExistDataSource = false;
        dataSources &&
            Object.keys(dataSources).forEach((key) => {
                const { name } = dataSources[key];
                if (dataSourceName == name) {
                    isExistDataSource = true;
                }
            });
        if (isExistDataSource) {
            message.error(lang.dataSourceAlreadyExists);
            return false;
        }
        let dataSourceFormItems = getDataSourceConfig(lang, dataSourceType);
        const dataAttribute = {};
        dataSourceFormItems &&
            dataSourceFormItems.forEach((item) => {
                const { name, valueSource } = item;
                if (name == 'dataSourceName' && valueSource == 'specified') {
                    item.value = dataSourceName;
                }
                dataAttribute[name] = item;
            });
        onSure({
            id: uuid.v1(),
            type: dataSourceType,
            name: dataSourceName,
            attributes: dataAttribute,
        });
    }

    handleCancelModal() {
        const { onCancel } = this.props;
        onCancel && onCancel();
    }

    handleDataSourceNameChange(e) {
        this.setState({
            dataSourceName: e.target.value,
        });
    }

    handleSelectDataSourceChange(type) {
        this.setState({
            dataSourceType: type,
        });
    }
}

export default reduxUtility.connectComponent({
    component: AddDataSourceFormModal,
    stateProps: ['lang'],
    actionProps: [],
});
