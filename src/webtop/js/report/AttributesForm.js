/**
 * Created by benyue.liu on 2017/6/9.
 */
import React, { Component } from 'react';
import * as objectUtility from '../utilities/objectUtility';
import * as reduxUtility from '../utilities/reduxUtility';
import * as typeUtility from '../utilities/typeUtility';
import { Icon, Modal, Button, Form } from 'antd';
const FormItem = Form.Item;
const confirm = Modal.confirm;

import AddFormItemModal from './AddFormItemModal';
import AttributesFormItem from './AttributesFormItem';
import GroupControl from './GroupControl';

class AttributesForm extends Component {
    constructor(props) {
        super(props);
        this.state = {
            formItemModalVisible: false,
            AddFormItemModal: Form.create()(AddFormItemModal),
            currentFormItem: null,
        };
    }

    render() {
        const { lang, state, formItems, reportFormItems, pageFormItems, level, isGroup, dataSource, params } = this.props;
        const { formItemModalVisible, AddFormItemModal, currentFormItem } = this.state;
        const addBtnLayout = {
            wrapperCol: { span: 22, offset: 1 },
        };
        const itemGroupObj = {};

        const { partId } = objectUtility.integratedReportComponentData({
            component: { attributes: formItems },
            reportAttributes: reportFormItems,
            pageAttributes: pageFormItems,
            componentState: state,
            params: params,
        });

        const propsParams = partId != null ? Object.assign({}, params, { partId: partId }) : params;
        let dataSourceValue = null,
            collectionSelectType = null;
        formItems &&
            Object.keys(formItems).forEach((key, i) => {
                const formItem = formItems[key];
                let { valueSource, name, value, controlProps, editableInViewMode, relevanceSource, relevanceFields } = formItem;
                let items = [],
                    itemCroup = itemGroupObj['group_' + formItem.groupId];
                if (itemCroup) {
                    items = itemCroup.items;
                }
                if (name == 'DataSourceName' && dataSource) {
                    dataSource.forEach((dataSourceItem) => {
                        if (dataSourceItem.name == value) {
                            dataSourceValue = dataSourceItem.data;
                            if (dataSourceItem.params && dataSourceItem.params.partId) {
                                propsParams.partId = dataSourceItem.params.partId;
                            }
                        }
                    });
                }
                if (name == 'CollectionSelectType' && dataSourceValue) {
                    collectionSelectType = value;
                }
                if (name == 'FieldName' && dataSourceValue) {
                    const keys = this.getChildrenOfFieldName(dataSourceValue, collectionSelectType);
                    if (keys.length) {
                        const controlChildren = [];
                        keys.forEach((key) => {
                            controlChildren.push({
                                name: key,
                                value: key,
                            });
                        });
                        if (!controlProps) {
                            controlProps = {};
                        }
                        formItem.controlProps = Object.assign({}, controlProps, { children: controlChildren });
                    }
                }
                if (!valueSource && formItem.groupId == null) {
                    return;
                }
                let isHide = false;
                if (relevanceSource) {
                    isHide = true;
                    const relevanceValue = formItems[relevanceSource] && formItems[relevanceSource].value;
                    const isRelevanceFieldArray = typeUtility.isArray(relevanceFields);
                    if (isRelevanceFieldArray) {
                        if (relevanceFields.indexOf(relevanceValue) > -1) {
                            isHide = false;
                        }
                    } else {
                        if (relevanceFields == relevanceValue || (!relevanceFields && !relevanceValue)) {
                            isHide = false;
                        }
                    }
                }
                if (name == 'paperType') {
                    isHide = true;
                }
                if (state != 'view' || editableInViewMode) {
                    !isHide &&
                        items.push(
                            <AttributesFormItem
                                key={i}
                                formItem={formItem}
                                reportAttributes={reportFormItems}
                                pageAttributes={pageFormItems}
                                level={level}
                                state={state}
                                params={propsParams}
                                onEdit={this.handleEditFormItem.bind(this)}
                                onDelete={this.handleDeleteFormItem.bind(this)}
                                onChange={this.handleListenFormItemChange.bind(this)}
                            />,
                        );
                    itemGroupObj['group_' + formItem.groupId] = {
                        name: formItem.groupName,
                        items: items,
                    };
                }
            });
        let groups = [];
        Object.keys(itemGroupObj).forEach((key, index) => {
            const { name, items } = itemGroupObj[key] || {};
            if (isGroup) {
                items &&
                    items.length &&
                    groups.push(
                        <GroupControl title={name} key={index}>
                            {items}
                        </GroupControl>,
                    );
            } else {
                groups = [].concat(groups, items);
            }
        });
        let addBtnTitle = '';
        if (level == 'page') {
            addBtnTitle = lang.addPageAttribute;
        } else if (level == 'report') {
            addBtnTitle = lang.addReportAttribute;
        }
        return (
            <div className="v-attributes-form-init">
                <div className="v-attribute-component-form-content">
                    <Form horizontal style={{ marginTop: isGroup ? 0 : 8 }}>
                        {groups}
                        {(level == 'report' || level == 'page') && state != 'view' ? (
                            <FormItem {...addBtnLayout}>
                                <Button type="dashed" className="v-report-form-button" onClick={this.handleOpenAddFormItemModal.bind(this)}>
                                    <Icon type="plus" /> {addBtnTitle}
                                </Button>
                            </FormItem>
                        ) : (
                            ''
                        )}
                        <AddFormItemModal
                            visible={formItemModalVisible}
                            level={level}
                            formItems={formItems}
                            item={currentFormItem}
                            reportAttributes={reportFormItems}
                            pageAttributes={pageFormItems}
                            onSure={this.handleSureAddFormItem.bind(this)}
                            onCancel={this.handleCancelFormItemModal.bind(this)}
                        />
                    </Form>
                </div>
            </div>
        );
    }

    getChildrenOfFieldName(data, collectionSelectType) {
        let keys = [];
        if (objectUtility.isObject(data)) {
            Object.keys(data).forEach((key) => {
                if (!typeUtility.isNormalObject(data[key])) {
                    keys.push(key);
                }
            });
        } else if (objectUtility.isArray(data)) {
            let arrayItem = null;
            if (collectionSelectType == 'First') {
                arrayItem = data[0];
            } else if (collectionSelectType == 'Last') {
                arrayItem = data[data.length - 1];
            } else {
            }
            if (arrayItem && objectUtility.isObject(arrayItem)) {
                Object.keys(arrayItem).forEach((key) => {
                    if (!typeUtility.isNormalObject(arrayItem[key])) {
                        keys.push(key);
                    }
                });
            }
        }
        return keys;
    }

    handleSureFormSetting(formItems) {
        const { onChange, level } = this.props;
        if (level == 'component') {
            const items = {};
            formItems &&
                Object.keys(formItems).forEach((key) => {
                    const { valueSource, sourceFieldName, value, name } = formItems[key];
                    if (!valueSource) {
                        items[key] = { value, name };
                    } else if (valueSource == 'specified') {
                        items[key] = { valueSource, value, name };
                    } else {
                        items[key] = { valueSource, sourceFieldName, name };
                    }
                });
            onChange && onChange(items);
        } else {
            onChange && onChange(formItems);
        }
    }

    handleOpenAddFormItemModal() {
        this.setState({
            formItemModalVisible: true,
            AddFormItemModal: Form.create()(AddFormItemModal),
        });
    }

    handleSureAddFormItem(items) {
        this.setState(
            {
                formItemModalVisible: false,
                currentFormItem: null,
            },
            () => {
                this.handleSureFormSetting(items);
            },
        );
    }

    handleEditFormItem(formItem) {
        this.setState({
            currentFormItem: formItem,
            AddFormItemModal: Form.create()(AddFormItemModal),
            formItemModalVisible: true,
        });
    }

    handleDeleteFormItem(formItem) {
        const { formItems, lang } = this.props;
        confirm({
            title: lang.sureDeleteFormItem(formItem.label),
            onOk: () => {
                const attributes = {};
                formItems &&
                    Object.keys(formItems).forEach((key) => {
                        const item = formItems[key];
                        if (formItem.name != key) {
                            attributes[key] = item;
                        }
                    });
                this.handleSureFormSetting(attributes);
            },
            onCancel() {},
        });
    }

    handleCancelFormItemModal() {
        this.setState({
            formItemModalVisible: false,
            currentFormItem: null,
        });
    }

    handleListenFormItemChange(item, width, height) {
        const { formItems } = this.props;
        const { name, controlProps, controlType } = item || {};
        const { type, originalSize } = controlProps || {};
        const newFormItems = Object.assign({}, formItems);
        if (type == 'image' && originalSize) {
            if (newFormItems.width && width != null) {
                newFormItems.width.value = width;
            }
            if (newFormItems.height && height != null) {
                newFormItems.height.value = height;
            }
        }
        newFormItems[name] = Object.assign({}, item);
        if (controlType == 'region' && newFormItems.regionId) {
            newFormItems.regionId.valueSource = '';
            newFormItems.regionId.value = '';
        }
        this.handleSureFormSetting(newFormItems);
    }
}

AttributesForm = Form.create()(AttributesForm);

export default reduxUtility.connectComponent({
    component: AttributesForm,
    stateProps: ['lang'],
    actionProps: [],
});
