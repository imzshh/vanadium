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

class ImportingFeedsForm extends Component {

    render() {
        let {lang,importFeed} = this.props;
        let items = [
            {
                id: 'directory',
                label: lang.monitoringPath
            },
            {
                id: 'recursive',
                label: lang.monitoringSubfolder,
                controlType: Switch
            },
            {
                id: 'dataType',
                label: lang.dataFormat,
                controlType: Select,
                controlChildren: this.getDataTypeSelectOptions()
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
                label: lang.carType
            },
            {
                id: 'defaultPartCode',
                label: lang.part
            },
            {
                id: 'disabled',
                label: lang.enOrdisabled,
                controlType: Switch,
                valuePropName: 'checked'
            }
        ];

        let actions = [
            <Button type="primary" htmlType="submit" key="save">{lang.save}</Button>
        ];

        return (
            <VForm items={items} actions={actions} data={importFeed} onSubmitData={this.props.onSubmitForm}></VForm>
        )
    }

    getDataTypeSelectOptions(){
        const {lang,importFeed} = this.props;
        let options = [];
        options.push(<Option key="" value={lang.vectorAutoExportFile}>{lang.vectorAutoExportFile}</Option>);
        if(importFeed.dataType){
            options = [];
            let optHtml = <Option key='1' value={importFeed.dataType}>{importFeed.dataType}</Option>;
            options.push(optHtml);
        }
        return options;
    }
}

class ImportingFeedsPage extends Component{

    constructor(props){
        super(props);
        this.state = {
            importFeed:{},
            current:''
        }
    }
    render(){
        let {lang,importFeedList} = this.props;
        if(!importFeedList || !importFeedList.length){
            return null;
        }
        const loopMenu = data => data.map((item) => {
            return <MenuItem key={item.id}>{item.directory}</MenuItem>;
        });
        return (
            <div>
                <div className="v-breadcrumb-bar">{lang.menuItemImportingFeeds}</div>
                <div className='v-toolbar'>
                    <Button type="primary" onClick={this.handlerAdd.bind(this)}>{lang.add}</Button>
                    <Button onClick={this.handlerDelete.bind(this)}>{lang.delete}</Button>
                </div>
                <Row type="flex" justify="start">
                    <Col span='8'>
                        <Menu selectedKeys={[this.state.current]} onClick={this.handlerSelect.bind(this)}>
                            {loopMenu(importFeedList)}
                        </Menu>
                    </Col>
                    <Col span='8'>
                        <ImportingFeedsForm lang={lang} importFeed={this.state.importFeed} onSubmitForm={this.handlerSaveForm.bind(this)}/>
                    </Col>
                </Row>
            </div>
        )
    }

    componentWillMount(){
        let {importFeedList} = this.props;
        if (!importFeedList || !importFeedList.length) {
            this.props.listImportFeedsRequest();
        }
    }

    handlerAdd(){
        this.setState({
            importFeed: {},
            current: ''
        });
    }

    handlerSelect(e){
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

    handlerDelete(){
        let {lang} = this.props;
        confirm({
            title:lang.confirmDeleteImporting,
            onOk: () => {
                let id = this.state.importFeed.id;
                deleteImportFeeds(id).then(({response, body}) => {
                    message.success(lang.deletedSuccessfully);
                    this.setState({
                        current:'',
                        importFeed:{}
                    });
                }).then(() => {
                    this.props.listImportFeedsRequest();
                }).catch(err => {
                    this.props.setError(err);
                });
            },
            onCancel() {}
        });
    }

    handlerSaveForm(values){
        let options = {
            importFeed:values
        };
        let importFeedId = this.state.importFeed.id;
        let {lang} = this.props;
        if(importFeedId){
            options = {
                importFeedId:importFeedId,
                importFeed:values
            };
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
                this.setState({
                    current:'' + body.importFeed.id,
                    importFeed:body.importFeed
                });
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