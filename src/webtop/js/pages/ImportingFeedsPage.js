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
        const formData = Object.assign({},importFeed);
        formData.disabled = !formData.disabled;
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
            key:'HaimaCmm',
            name:lang.haimaCmm
        },{
            key:'SaicCmmRtf',
            name:lang.saicCmmRtf
        },{
            key:'FawVwChengduDmo',
            name:lang.fawVwChengduDmo
        },{
            key:'FawVwChengduGapFlush',
            name:lang.fawVwChengduGapFlush
        },{
            key:'FawVwChengduCheckingFixture',
            name:lang.fawVwChengduCheckingFixture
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
        if(!importFeedList){
            return null;
        }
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
                    <Menu selectedKeys={[this.state.current]} onClick={this.handleSelect.bind(this)}>
                        {loopMenu(importFeedList)}
                    </Menu>
                </div>
                <div className="v-setting-right-form v-form-container-sm">
                    <ImportingFeedsForm lang={lang} importFeed={this.state.importFeed} onSubmitData={this.handleSaveForm.bind(this)}/>
                </div>
            </div>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
        let {importFeedList} = this.props;
        if (!importFeedList || !importFeedList.length) {
            this.props.listImportFeedsRequest();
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
        let {lang} = this.props;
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
                    this.props.listImportFeedsRequest();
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
        let {lang} = this.props;
        if(importFeedId){
            options.importFeedId = importFeedId;
            editImportFeeds(importFeedId,options).then(({response, body}) => {
                message.success(lang.editSuccessfully);
            }).then(() => {
                this.props.listImportFeedsRequest();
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
                this.props.listImportFeedsRequest();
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