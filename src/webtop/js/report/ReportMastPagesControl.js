/**
 * Created by benyue.liu on 2017/6/19.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import FontAwesome from '../components/FontAwesome';
import {Button} from 'antd';

class ReportMastPagesControl extends Component {

    render(){
        const {mastPages,lang} = this.props;
        const mastPageItems = [];
        mastPages && mastPages.forEach((item,index) => {
            const {attributes} = item;
            const {name} = attributes || {};
            mastPageItems.push(<li key={index} onClick={() => {this.handleViewMastPageContent(item,index)}}>
                <span>{name}</span>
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
            </div>
        )
    }

    handleViewMastPageContent(mastPage,mastPageIndex){
        const {onSelect} = this.props;
        onSelect && onSelect(mastPage,mastPageIndex);
    }

    handleAddMastPage(){
        const {onAdd} = this.props;
        onAdd && onAdd();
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