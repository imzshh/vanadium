/**
 * Created by benyue.liu on 2017/6/19.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import FontAwesome from '../components/FontAwesome';
import {Button,Modal,Form,Input} from 'antd';

class ReportMastPagesControl extends Component {

    constructor(props){
        super(props);
        this.state = {
            modalVisible: false,
            mastPageName: ''
        }
    }

    render(){
        const {mastPages,lang} = this.props;
        const {modalVisible,mastPageName} = this.state;
        const formItemLayout = {
            labelCol: {span:6},
            wrapperCol: {span:16},
        };
        const mastPageItems = [];
        mastPages && mastPages.forEach((item,index) => {
            const {attributes} = item;
            const {value} = attributes && attributes.mastPageName || {};
            mastPageItems.push(<li key={index} onClick={() => {this.handleViewMastPageContent(item,index)}}>
                <span>{value}</span>
            </li>);
        });
        return (
            <div className="v-relative-wrapper">
                <ul className="v-tool-list v-tool-margin v-tools-padding">
                    {mastPageItems}
                    <li className="v-tool-item-hover-normal">
                        <Button type="dashed" style={{width: '100%'}} onClick={this.handleAddMastPage.bind(this)}>
                            <FontAwesome type="plus"/> {lang.add}
                        </Button>
                    </li>
                </ul>
                <Modal title="添加母版" visible={modalVisible} onOk={this.handleSureAddMastPage.bind(this)}
                       onCancel={this.handleCancelAddMastPage.bind(this)}>
                    <Form>
                        <Form.Item label="母版名" {...formItemLayout}>
                            <Input value={mastPageName} onChange={this.handleListenMastPageNameChange.bind(this)}/>
                        </Form.Item>
                    </Form>
                </Modal>
            </div>
        )
    }

    handleViewMastPageContent(mastPage,mastPageIndex){
        const {onSelect} = this.props;
        onSelect && onSelect(mastPage,mastPageIndex);
    }

    handleListenMastPageNameChange(e){
        this.setState({
            mastPageName: e.target.value
        });
    }

    handleSureAddMastPage(){
        this.setState({
            modalVisible: false
        },() => {
            const {onAdd} = this.props;
            const {mastPageName} = this.state;
            onAdd && onAdd(mastPageName);
        });
    }

    handleCancelAddMastPage(){
        this.setState({
            modalVisible: false
        });
    }

    handleAddMastPage(){
        this.setState({
            modalVisible: true
        });
    }
}

export default reduxUtility.connectComponent({
    component: ReportMastPagesControl,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});