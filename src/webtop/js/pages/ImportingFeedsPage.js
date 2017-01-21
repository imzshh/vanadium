/**
 * Created by benyue.liu on 2016/5/3.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,Row,Col,Form,Input,Select,Menu,message,Modal,Switch} from 'antd';
import {addImportFeeds,editImportFeeds,deleteImportFeeds} from '../apis/importingFeedsApi';
import VForm from '../components/VForm';

const MenuItem = Menu.Item;
const confirm = Modal.confirm;
const Option = Select.Option;

class ImportingFeedsForm extends Component {

    render() {
        let {lang,importFeed} = this.props;
        const formData = Object.assign({},importFeed,{disabled: !importFeed.disabled});
        let items = [
            {
                id: 'directory',
                label: lang.monitoringPath
            },
            {
                id: 'recursive',
                label: lang.monitoringSubfolder,
                controlType: Switch,
                valuePropName: 'checked'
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
                }
            },
            {
                id: 'defaultCompanyCode',
                label: lang.company
            },
            {
                id: 'defaultPlantCode',
                label: lang.plant
            },
            {
                id: 'defaultShopCode',
                label: lang.shop
            },
            {
                id: 'defaultStationCode',
                label: lang.station
            },
            {
                id: 'defaultModelCode',
                label: lang.vehicleModel
            },
            {
                id: 'defaultPartCode',
                label: lang.part
            },
            {
                id: 'disabled',
                label: lang.enabled,
                controlType: Switch,
                valuePropName: 'checked'
            }
        ];

        let actions = [
            <Button type="primary" htmlType="submit" key="save">{lang.save}</Button>
        ];

        return (
            <VForm items={items} actions={actions} data={formData} onSubmitData={this.props.onSubmitData}></VForm>
        )
    }

    getDataTypeSelectOptions(){
        const {lang,importFeed} = this.props;
        let obj = [{
            key:'VectorAutomatic',
            name:lang.vectorAutomatic
        },{
            key:'VectorManual',
            name:lang.vectorManual
        },{
            key:'dmo',
            name:lang.fileFormatDmo
        }];
        let options = [];
        obj.forEach(item => {
            let optHtml = <Option key={item.key} value={item.key}>{item.name}</Option>;
            options.push(optHtml);
        });
        return options;
    }
}

class ImportingFeedsPage extends Component{

    constructor(props){
        super(props);
        this.state = {
            importFeed:{},
            current:''
        };
    }
    render(){
        let {lang,importFeedList} = this.props;
        const loopMenu = data => data.map((item) => {
            return <MenuItem key={item.id}>{item.directory}</MenuItem>;
        });
        return (
            <div className="v-setting-page">
                <div className='v-setting-tools'>
                    <Button type="primary" onClick={this.handleAdd.bind(this)}>{lang.add}</Button>
                    <Button onClick={this.handleDelete.bind(this)}>{lang.delete}</Button>
                </div>
                <div className="v-setting-left-nav">
                    {
                        importFeedList && importFeedList.length ?
                        <Menu selectedKeys={[this.state.current]} onClick={this.handleSelect.bind(this)}>
                            {loopMenu(importFeedList)}
                        </Menu>:
                        <div className="v-no-data-prompt">{lang.noData}</div>
                    }

                </div>
                <div className="v-setting-right-form">
                    <div className="v-form-container-sm">
                        <ImportingFeedsForm lang={lang} importFeed={this.state.importFeed} onSubmitData={this.handleSaveForm.bind(this)}/>
                    </div>
                </div>
            </div>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
        let {importFeedList,listImportFeedsRequest} = this.props;
        if (!importFeedList || !importFeedList.length) {
            listImportFeedsRequest();
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    handleAdd(){
        this.setState({
            importFeed: {},
            current: ''
        });
    }

    handleSelect(e){
        let {importFeedList} = this.props;
        importFeedList.forEach((item) => {
            if(e.key == item.id){
                this.setState({
                    importFeed:item,
                    current:e.key
                });
                return null;
            }
        });
    }

    handleDelete(){
        let {lang,listImportFeedsRequest} = this.props;
        confirm({
            title:lang.confirmDeleteImporting,
            onOk: () => {
                let id = this.state.importFeed.id;
                deleteImportFeeds(id).then(({response, body}) => {
                    message.success(lang.deletedSuccessfully);
                    if(this.isMountedFlag){
                        this.setState({
                            current:'',
                            importFeed:{}
                        });
                    }
                }).then(() => {
                    listImportFeedsRequest();
                }).catch(err => {
                    this.props.setError(err);
                });
            },
            onCancel() {}
        });
    }

    handleSaveForm(values){
        if(values){
            values.disabled = !values.disabled;
        }
        let options = {
            importFeed:values
        };
        let importFeedId = this.state.importFeed.id;
        let {lang,listImportFeedsRequest} = this.props;
        if(importFeedId){
            options.importFeedId = importFeedId;
            editImportFeeds(importFeedId,options).then(({response, body}) => {
                if(this.isMountedFlag){
                    message.success(lang.editSuccessfully);
                    this.setState({
                        importFeed:body.importFeed
                    });
                }
            }).then(() => {
                listImportFeedsRequest();
            }).catch(err => {
                this.props.setError(err);
            });
        }else{
            addImportFeeds(options).then(({response, body}) => {
                message.success(lang.addSuccessfully);
                if(this.isMountedFlag){
                    this.setState({
                        current:'' + body.importFeed.id,
                        importFeed:body.importFeed
                    });
                }
            }).then(() => {
                listImportFeedsRequest();
            }).catch(err => {
                this.props.setError(err);
            });
        }
    }
}

export default reduxUtility.connectComponent({
    component: ImportingFeedsPage,
    stateProps: [
        'lang',
        'importFeedList'
    ],
    actionProps: [
        'setError',
        'listImportFeedsRequest'
    ]
});