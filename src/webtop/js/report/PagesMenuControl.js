/**
 * Created by benyue.liu on 2017/6/19.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import { Menu, Button } from 'antd';

class PagesMenuControl extends Component {
    render() {
        const { pageIndex, options, lang } = this.props;
        return (
            <div className="v-report-pages-menu">
                <Button onClick={this.handleViewMastPages.bind(this)}>{lang.editMaster}</Button>
                <ul
                    className="v-page-name-menu"
                    onClick={this.handleSelectMenuItem.bind(this)}
                    onDragOver={this.handleListenDragOver.bind(this)}
                    onDragStart={this.handleListenDragStart.bind(this)}
                    onDragEnd={this.handleListenDragEnd.bind(this)}
                    onDrop={this.handleListenDrop.bind(this)}
                >
                    {options &&
                        options.map((item, index) => {
                            const key = index + 1;
                            const { attributes } = item;
                            const { value } = (attributes && attributes.pageName) || {};
                            const defaultPageName = lang.definePageName(key);
                            const liClassName =
                                index != pageIndex
                                    ? 'v-page-name-menu-item v-text-overflow-ellipsis'
                                    : 'v-page-name-menu-item v-text-overflow-ellipsis v-page-name-menu-item-selected';
                            return (
                                <li className={liClassName} key={index} value={index} draggable={true}>
                                    {value || `< ${defaultPageName} >`}
                                </li>
                            );
                        })}
                </ul>
            </div>
        );
    }

    handleListenDrop(e) {
        e = e || window.event;
        e.preventDefault();
        e.stopPropagation();
        return false;
    }

    handleListenDragStart(e) {
        e.stopPropagation();
        if (e.target && e.target.nodeName == 'LI') {
            this.dragElementIndex = e.target.value;
        }
    }

    handleListenDragOver(e) {
        e.preventDefault();
        if (e.target && e.target.nodeName == 'LI') {
            this.targetElementIndex = e.target.value;
            return true;
        }
    }

    handleListenDragEnd(e) {
        e.preventDefault();
        if (e.target && e.target.nodeName == 'LI') {
            const dragIndex = this.dragElementIndex;
            const targetIndex = this.targetElementIndex;
            if (dragIndex != null && targetIndex != null && dragIndex != targetIndex) {
                const { onSort } = this.props;
                onSort && onSort(dragIndex, targetIndex, dragIndex);
                this.dragElementIndex = null;
                this.targetElementIndex = null;
            }
        }
    }

    handleSelectMenuItem(e) {
        if (e.target && e.target.nodeName == 'LI') {
            const { onOpen } = this.props;
            let pageIndex = null;
            const key = e.target.value;
            if (key != null) {
                pageIndex = parseInt(key, 10);
            }
            onOpen && onOpen(pageIndex);
        }
    }

    handleViewMastPages() {
        const { onViewMastPage } = this.props;
        onViewMastPage && onViewMastPage();
    }
}

export default reduxUtility.connectComponent({
    component: PagesMenuControl,
    stateProps: ['lang'],
    actionProps: [],
});
