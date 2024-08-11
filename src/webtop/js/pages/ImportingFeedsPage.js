/**
 * Created by benyue.liu on 2016/5/3.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';

import VForm from '../components/VForm';
import { Button, Select, Menu, message, Modal, Switch } from 'antd';
const MenuItem = Menu.Item;
const confirm = Modal.confirm;
const Option = Select.Option;

import { addImportFeeds, editImportFeeds, deleteImportFeeds } from '../apis/importingFeedsApi';

class ImportingFeedsForm extends Component {
    render() {
        const { lang, importFeed } = this.props;
        const formData = Object.assign({}, importFeed, { disabled: !importFeed.disabled });
        let items = [
            {
                id: 'directory',
                label: lang.monitoringPath,
            },
            {
                id: 'recursive',
                label: lang.monitoringSubfolder,
                controlType: Switch,
                valuePropName: 'checked',
            },
            {
                id: 'dataType',
                label: lang.dataFormat,
                controlType: Select,
                controlChildren: this.getDataTypeSelectOptions(),
                fieldOptionsMapper: (fieldOptions, data) => {
                    fieldOptions.value = fieldOptions.value || '';
                    fieldOptions.initialValue = fieldOptions.initialValue || '';
                    return fieldOptions;
                },
            },
            {
                id: 'defaultCompanyCode',
                label: lang.company,
            },
            {
                id: 'defaultPlantCode',
                label: lang.plant,
            },
            {
                id: 'defaultShopCode',
                label: lang.shop,
            },
            {
                id: 'defaultStationCode',
                label: lang.station,
            },
            {
                id: 'defaultModelCode',
                label: lang.vehicleModel,
            },
            {
                id: 'defaultPartCode',
                label: lang.part,
            },
            {
                id: 'disabled',
                label: lang.enabled,
                controlType: Switch,
                valuePropName: 'checked',
            },
        ];

        let actions = [
            <Button type="primary" htmlType="submit" key="save">
                {lang.save}
            </Button>,
        ];

        return <VForm items={items} actions={actions} data={formData} onSubmitData={this.props.onSubmitData} />;
    }

    getDataTypeSelectOptions() {
        const { lang } = this.props;
        let obj = [
            {
                key: 'VectorAutomatic',
                name: lang.vectorAutomatic,
            },
            {
                key: 'VectorManual',
                name: lang.vectorManual,
            },
            {
                key: 'dmo',
                name: lang.fileFormatDmo,
            },
        ];
        let options = [];
        obj.forEach((item) => {
            let optHtml = (
                <Option key={item.key} value={item.key}>
                    {item.name}
                </Option>
            );
            options.push(optHtml);
        });
        return options;
    }
}

class ImportingFeedsPage extends Component {
    constructor(props) {
        super(props);
        this.state = {
            importFeed: null,
            current: '',
        };
    }

    render() {
        const { lang, importFeedList } = this.props;
        const { current, importFeed } = this.state;

        return (
            <div className="v-setting-page">
                <div className="v-setting-tools">
                    <Button type="primary" onClick={this.handleAdd.bind(this)}>
                        {lang.add}
                    </Button>
                    <Button onClick={this.handleDelete.bind(this)}>{lang.delete}</Button>
                </div>
                <div className="v-setting-left-nav">
                    {importFeedList && importFeedList.length ? (
                        <Menu selectedKeys={[current]} onClick={this.handleSelect.bind(this)}>
                            {importFeedList.map((item) => {
                                return <MenuItem key={item.id}>{item.directory}</MenuItem>;
                            })}
                        </Menu>
                    ) : (
                        <div className="v-no-data-prompt">{lang.noData}</div>
                    )}
                </div>
                <div className="v-setting-right-form">
                    <div className="v-form-container-sm">
                        <ImportingFeedsForm lang={lang} importFeed={importFeed || {}} onSubmitData={this.handleSaveForm.bind(this)} />
                    </div>
                </div>
            </div>
        );
    }

    componentDidMount() {
        this.isMountedFlag = true;
        let { importFeedList, listImportFeedsRequest } = this.props;
        if (!importFeedList || !importFeedList.length) {
            listImportFeedsRequest();
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    handleAdd() {
        this.setState({
            importFeed: null,
            current: '',
        });
    }

    handleSelect(e) {
        const { importFeedList } = this.props;
        const currentImportFeed = importFeedList && importFeedList.find((item) => e.key == item.id);
        if (currentImportFeed) {
            this.setState({
                importFeed: currentImportFeed,
                current: e.key,
            });
        }
    }

    handleDelete() {
        const { lang } = this.props;
        confirm({
            title: lang.confirmDeleteImporting,
            onOk: () => {
                const { id } = this.state.importFeed || {};
                this.deleteImportFeedRequest(id);
            },
            onCancel() {},
        });
    }

    handleSaveForm(values) {
        if (values) {
            values.disabled = !values.disabled;
        }
        const options = {
            importFeed: values,
        };
        const { id } = this.state.importFeed || {};
        if (id) {
            options.importFeedId = id;
            this.editImportFeedsRequest(options);
        } else {
            this.createImportFeedsRequest(options);
        }
    }

    deleteImportFeedRequest(importFeedId) {
        const { lang, listImportFeedsRequest, setError } = this.props;
        deleteImportFeeds(importFeedId)
            .then(({ response, body }) => {
                if (this.isMountedFlag) {
                    this.setState({
                        current: '',
                        importFeed: null,
                    });
                    message.success(lang.deletedSuccessfully);
                }
            })
            .then(() => {
                this.isMountedFlag && listImportFeedsRequest();
            })
            .catch((err) => {
                if (this.isMountedFlag) {
                    setError(err);
                }
            });
    }

    editImportFeedsRequest(options) {
        const { lang, listImportFeedsRequest, setError } = this.props;
        editImportFeeds(options)
            .then(({ response, body }) => {
                if (this.isMountedFlag) {
                    message.success(lang.editSuccessfully);
                    this.setState({
                        importFeed: body.importFeed,
                    });
                }
            })
            .then(() => {
                this.isMountedFlag && listImportFeedsRequest();
            })
            .catch((err) => {
                if (this.isMountedFlag) {
                    setError(err);
                }
            });
    }

    createImportFeedsRequest() {
        const { lang, listImportFeedsRequest, setError } = this.props;
        addImportFeeds(options)
            .then(({ response, body }) => {
                if (this.isMountedFlag) {
                    message.success(lang.addSuccessfully);
                    this.setState({
                        current: '' + body.importFeed.id,
                        importFeed: body.importFeed,
                    });
                }
            })
            .then(() => {
                this.isMountedFlag && listImportFeedsRequest();
            })
            .catch((err) => {
                if (this.isMountedFlag) {
                    setError(err);
                }
            });
    }
}

export default reduxUtility.connectComponent({
    component: ImportingFeedsPage,
    stateProps: ['lang', 'importFeedList'],
    actionProps: ['setError', 'listImportFeedsRequest'],
});
