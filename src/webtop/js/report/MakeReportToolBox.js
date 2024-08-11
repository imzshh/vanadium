/**
 * Created by benyue.liu on 2017/4/6.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import PagesMenuControl from './PagesMenuControl';
import ReportComponentListControl from './ReportComponentListControl';
import ReportMastPagesControl from './ReportMastPagesControl';
import { Tabs } from 'antd';
const TabPane = Tabs.TabPane;

class MakeReportToolBox extends Component {
    constructor(props) {
        super(props);
        this.state = {
            selectedTabKey: 'components',
        };
    }

    render() {
        const { lang, reportTpl, pageIndex, pageType, partId, selectedComponentKey } = this.props;
        const { mastPages, pages } = reportTpl || {};
        const { selectedTabKey } = this.state;
        if (pageType == 'mastPage') {
            return (
                <div className="v-report-tool-content v-report-tool-wrapper">
                    <Tabs activeKey={selectedTabKey} onChange={this.handleSwitchSettingTab.bind(this)}>
                        <TabPane key="components" tab={lang.component}>
                            <ReportComponentListControl
                                partId={partId}
                                selectedKey={selectedComponentKey}
                                onSelect={this.handleSelectComponent.bind(this)}
                                onDrag={this.handleDragComponent.bind(this)}
                                onCreateMultiple={this.handleCreateMultipleComponents.bind(this)}
                            />
                        </TabPane>
                        <TabPane key="mastPages" tab={lang.master}>
                            <ReportMastPagesControl
                                pageIndex={pageIndex}
                                mastPages={mastPages}
                                onOpen={this.handleOpenMastPage.bind(this)}
                                onViewPages={this.handleViewPages.bind(this)}
                            />
                        </TabPane>
                    </Tabs>
                </div>
            );
        }
        return (
            <div className="v-report-tool-content v-report-tool-wrapper">
                <Tabs activeKey={selectedTabKey} onChange={this.handleSwitchSettingTab.bind(this)}>
                    <TabPane key="components" tab={lang.component}>
                        <ReportComponentListControl
                            partId={partId}
                            selectedKey={selectedComponentKey}
                            onSelect={this.handleSelectComponent.bind(this)}
                            onDrag={this.handleDragComponent.bind(this)}
                            onCreateMultiple={this.handleCreateMultipleComponents.bind(this)}
                        />
                    </TabPane>
                    <TabPane key="pages" tab={lang.page}>
                        <PagesMenuControl
                            options={pages}
                            pageIndex={pageIndex}
                            onOpen={this.handleOpenPage.bind(this)}
                            onSort={this.handleDragOrDropPageSort.bind(this)}
                            onViewMastPage={this.handleViewMastPages.bind(this)}
                        />
                    </TabPane>
                </Tabs>
            </div>
        );
    }

    handleViewPages() {
        this.setState(
            {
                selectedTabKey: 'pages',
            },
            () => {
                const { onViewPages } = this.props;
                onViewPages && onViewPages();
            },
        );
    }

    handleViewMastPages() {
        this.setState(
            {
                selectedTabKey: 'mastPages',
            },
            () => {
                const { onViewMastPages } = this.props;
                onViewMastPages && onViewMastPages();
            },
        );
    }

    handleDragOrDropPageSort(dragIndex, targetIndex, oldIndex) {
        const { reportTpl, onSortPage } = this.props;
        const { pages } = reportTpl || {};
        const newPages = [].concat(pages);
        const dragPage = newPages[dragIndex];
        newPages.splice(dragIndex, 1);
        newPages.splice(targetIndex, 0, dragPage);
        reportTpl.pages = newPages;
        onSortPage && onSortPage(reportTpl, targetIndex, oldIndex);
    }

    handleSelectComponent(component) {
        const { onSelectComponent } = this.props;
        onSelectComponent && onSelectComponent(component);
    }

    handleDragComponent(component) {
        const { onDragComponent } = this.props;
        onDragComponent && onDragComponent(component);
    }

    handleSwitchSettingTab(key) {
        this.setState({
            selectedTabKey: key,
        });
    }

    handleOpenPage(index) {
        const { onOpenPage } = this.props;
        onOpenPage && onOpenPage(index);
    }

    handleOpenMastPage(mastPageIndex) {
        const { onOpenMastPage } = this.props;
        onOpenMastPage && onOpenMastPage(mastPageIndex);
    }

    handleCreateMultipleComponents(components) {
        const { onCreateMultiple } = this.props;
        onCreateMultiple && onCreateMultiple(components);
    }
}

export default reduxUtility.connectComponent({
    component: MakeReportToolBox,
    stateProps: ['lang'],
    actionProps: [],
});
